'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { mockStudentAnalytics, mockDashboardStats, mockHeadDashboardStats, mockBranchExpenses, StudentAnalytics, DashboardStats, BranchStats, BranchExpense } from '@/app/utils/mockData'
import styles from './Dashboard.module.css'

import SideNav from './SideNav'

export default function AdminDashboardPage() {
    const router = useRouter()
    const [analytics, setAnalytics] = useState<StudentAnalytics[]>([])
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [headStats, setHeadStats] = useState<BranchStats[] | null>(null)
    const [isHeadAdmin, setIsHeadAdmin] = useState(false)
    const [isBranchAdmin, setIsBranchAdmin] = useState(false)
    const [branchId, setBranchId] = useState<string>('')
    const [branchExpenses, setBranchExpenses] = useState<BranchExpense[]>([])
    const [selectedMonth, setSelectedMonth] = useState<string>('all')

    useEffect(() => {
        const isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn')
        const isHeadAdminLoggedIn = localStorage.getItem('isHeadAdminLoggedIn')
        const isBranchLoggedIn = localStorage.getItem('isBranchAdmin')
        const loggedInBranchId = localStorage.getItem('loggedInBranchId')

        if (isHeadAdminLoggedIn === 'true') {
            setIsHeadAdmin(true)
            setHeadStats(mockHeadDashboardStats)
        } else if (isBranchLoggedIn === 'true' && loggedInBranchId) {
            setIsBranchAdmin(true)
            setBranchId(loggedInBranchId)
            setAnalytics(mockStudentAnalytics.filter(s => s.branchId === loggedInBranchId))
            setHeadStats(mockHeadDashboardStats?.filter(b => b.id === loggedInBranchId) || [])
            setBranchExpenses(mockBranchExpenses.filter(e => e.branchId === loggedInBranchId))
        } else if (isAdminLoggedIn === 'true') {
            setAnalytics(mockStudentAnalytics)
            setStats(mockDashboardStats)
        } else {
            router.push('/admin/login')
        }
    }, [router])

    const handleLogout = () => {
        localStorage.removeItem('isAdminLoggedIn')
        localStorage.removeItem('isHeadAdminLoggedIn')
        localStorage.removeItem('isBranchAdmin')
        localStorage.removeItem('loggedInBranchId')
        router.push('/admin/login')
    }

    if (isHeadAdmin) {
        if (!headStats) return null
        return (
            <div className={styles.container}>
                <SideNav />
                <header className={styles.header}>
                    <h1>Head Admin Dashboard</h1>
                    <button onClick={handleLogout} className={styles.logoutButton}>Logout</button>
                </header>

                <main className={styles.main}>
                    {/* Aggregate Stats */}
                    <div className={styles.statsGrid} style={{ marginBottom: '40px' }}>
                        <div className={styles.card} style={{ borderLeft: '5px solid #4CAF50' }}>
                            <h3>Total Admissions (All Branches)</h3>
                            <p className={styles.statValue}>
                                {headStats.reduce((sum, branch) => sum + branch.totalAdmissions, 0)}
                            </p>
                        </div>
                        <div className={styles.card} style={{ borderLeft: '5px solid #FFC107' }}>
                            <h3>Total Pending Fees</h3>
                            <p className={`${styles.statValue} ${styles.warning}`}>
                                ₹{headStats.reduce((sum, branch) => sum + branch.pendingFees, 0).toLocaleString()}
                            </p>
                        </div>
                        <div className={styles.card} style={{ borderLeft: '5px solid #F44336' }}>
                            <h3>Total Expenses</h3>
                            <p className={`${styles.statValue} ${styles.warning}`}>
                                ₹{headStats.reduce((sum, branch) => sum + branch.pendingExpenses, 0).toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <h2 className={styles.sectionTitle}>Branch Wise Analytics</h2>
                    <div className={styles.statsGrid}>
                        {headStats.map((branch) => (
                            <div key={branch.id} className={styles.card}>
                                <h3 style={{ color: '#ff3333', marginBottom: '15px' }}>{branch.name}</h3>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Admissions:</span>
                                        <strong>{branch.totalAdmissions}</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Pending Fees:</span>
                                        <strong style={{ color: '#eab308' }}>₹{branch.pendingFees.toLocaleString()}</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Expenses:</span>
                                        <strong style={{ color: '#ef4444' }}>₹{branch.pendingExpenses.toLocaleString()}</strong>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        )
    }

    if (isBranchAdmin) {
        const branchName = mockHeadDashboardStats.find(b => b.id === branchId)?.name || 'Branch'
        const branchStat = mockHeadDashboardStats.find(b => b.id === branchId)

        const filteredExpenses = selectedMonth === 'all'
            ? branchExpenses
            : branchExpenses.filter(e => new Date(e.date).toLocaleString('default', { month: 'long' }) === selectedMonth)

        const months = Array.from(new Set(branchExpenses.map(e => new Date(e.date).toLocaleString('default', { month: 'long' }))))

        return (
            <div className={styles.container}>
                <SideNav />
                <header className={styles.header}>
                    <h1>{branchName}</h1>
                    <button onClick={handleLogout} className={styles.logoutButton}>Logout</button>
                </header>

                <main className={styles.main}>
                    <div className={styles.statsGrid}>
                        <div className={styles.card}>
                            <h3>Total Students</h3>
                            <p className={styles.statValue}>{branchStat?.totalAdmissions || 0}</p>
                        </div>
                        <div className={styles.card}>
                            <h3>Pending Fees</h3>
                            <p className={`${styles.statValue} ${styles.warning}`}>₹{branchStat?.pendingFees.toLocaleString() || 0}</p>
                        </div>
                        <div className={styles.card}>
                            <h3>Pending Expenses</h3>
                            <p className={`${styles.statValue} ${styles.warning}`}>₹{branchStat?.pendingExpenses.toLocaleString() || 0}</p>
                        </div>
                    </div>

                    <h2 className={styles.sectionTitle}>Student List</h2>
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Student Name</th>
                                    <th>Course</th>
                                    <th>Status</th>
                                    <th>Last Active</th>
                                </tr>
                            </thead>
                            <tbody>
                                {analytics.map((student) => (
                                    <tr key={student.id}>
                                        <td>{student.name}</td>
                                        <td>{student.course}</td>
                                        <td>
                                            <span className={`${styles.status} ${styles[student.status.toLowerCase()]}`}>
                                                {student.status}
                                            </span>
                                        </td>
                                        <td>{student.lastActive}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '40px', marginBottom: '20px' }}>
                        <h2 className={styles.sectionTitle} style={{ margin: 0 }}>Expenses</h2>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            style={{ padding: '8px 12px', borderRadius: '5px', border: '1px solid #ddd', backgroundColor: '#333', color: 'white' }}
                        >
                            <option value="all">All Months</option>
                            {months.map(month => <option key={month} value={month}>{month}</option>)}
                        </select>
                    </div>

                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredExpenses.map((expense) => (
                                    <tr key={expense.id}>
                                        <td>{expense.date}</td>
                                        <td>{expense.description}</td>
                                        <td>₹{expense.amount.toLocaleString()}</td>
                                        <td>
                                            <span style={{
                                                padding: '5px 10px',
                                                borderRadius: '15px',
                                                fontSize: '0.85rem',
                                                backgroundColor: expense.status === 'Approved' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 193, 7, 0.2)',
                                                color: expense.status === 'Approved' ? '#4CAF50' : '#FFC107'
                                            }}>
                                                {expense.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {filteredExpenses.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>No expenses found for this month</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        )
    }

    if (!stats) return null

    return (
        <div className={styles.container}>
            <SideNav />
            <header className={styles.header}>
                <h1>Admin Dashboard</h1>
                <button onClick={handleLogout} className={styles.logoutButton}>Logout</button>
            </header>

            <main className={styles.main}>
                <div className={styles.statsGrid}>
                    <div className={styles.card}>
                        <h3>Total Students</h3>
                        <p className={styles.statValue}>{stats.totalStudents}</p>
                    </div>
                    <div className={styles.card}>
                        <h3>Active Courses</h3>
                        <ul className={styles.courseList}>
                            {stats.activeCourses.map((course, index) => (
                                <li key={index}>{course}</li>
                            ))}
                        </ul>
                    </div>
                    <div className={styles.card}>
                        <h3>Today's Classes</h3>
                        <p className={styles.statValue}>{stats.todaysClasses}</p>
                    </div>
                    <div className={styles.card}>
                        <h3>Upcoming Events</h3>
                        <p className={styles.statValue}>{stats.upcomingEvents}</p>
                    </div>
                    <div className={styles.card}>
                        <h3>Fee Pending</h3>
                        <p className={`${styles.statValue} ${styles.warning}`}>{stats.feePendingStudents}</p>
                    </div>
                    <div className={styles.card}>
                        <h3>New Admissions</h3>
                        <p className={`${styles.statValue} ${styles.success}`}>{stats.newAdmissions}</p>
                    </div>
                    <div className={styles.card}>
                        <h3>Teachers / Gurus</h3>
                        <p className={styles.statValue}>{stats.teachersCount}</p>
                    </div>
                </div>

                <h2 className={styles.sectionTitle}>Musical Courses Analytics</h2>

                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Student Name</th>
                                <th>Course</th>
                                <th>Progress</th>
                                <th>Status</th>
                                <th>Last Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analytics.map((student) => (
                                <tr key={student.id}>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <div className={styles.progressBarContainer}>
                                            <div
                                                className={styles.progressBar}
                                                style={{ width: `${student.progress}%` }}
                                            ></div>
                                            <span className={styles.progressText}>{student.progress}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`${styles.status} ${styles[student.status.toLowerCase()]}`}>
                                            {student.status}
                                        </span>
                                    </td>
                                    <td>{student.lastActive}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    )
}
