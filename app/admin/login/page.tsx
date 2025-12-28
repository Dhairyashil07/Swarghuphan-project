'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './AdminLogin.module.css'

export default function AdminLoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const router = useRouter()

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault()
        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('isAdminLoggedIn', 'true')
            localStorage.removeItem('isHeadAdminLoggedIn')
            localStorage.removeItem('isBranchAdmin')
            localStorage.removeItem('loggedInBranchId')
            router.push('/admin/dashboard')
        } else if (username === 'headadmin' && password === 'head123') {
            localStorage.setItem('isHeadAdminLoggedIn', 'true')
            localStorage.removeItem('isAdminLoggedIn')
            localStorage.removeItem('isBranchAdmin')
            localStorage.removeItem('loggedInBranchId')
            router.push('/admin/dashboard')
        } else if (username === 'karamveer' && password === 'pass123') {
            setBranchLogin('1')
        } else if (username === 'godoli' && password === 'pass123') {
            setBranchLogin('2')
        } else if (username === 'krantismurti' && password === 'pass123') {
            setBranchLogin('3')
        } else if (username === 'karad' && password === 'pass123') {
            setBranchLogin('4')
        } else {
            setError('Invalid username or password')
        }
    }

    const setBranchLogin = (branchId: string) => {
        localStorage.setItem('isBranchAdmin', 'true')
        localStorage.setItem('loggedInBranchId', branchId)
        localStorage.removeItem('isAdminLoggedIn')
        localStorage.removeItem('isHeadAdminLoggedIn')
        router.push('/admin/dashboard')
    }

    return (
        <div className={styles.container}>
            <div className={styles.loginBox}>
                <h1 className={styles.title}>Admin Login</h1>
                <form onSubmit={handleLogin} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label htmlFor="username">Username</label>
                        <input
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={styles.input}
                            required
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={styles.input}
                            required
                        />
                    </div>
                    {error && <p className={styles.error}>{error}</p>}
                    <button type="submit" className={styles.button}>Login</button>
                </form>
            </div>
        </div>
    )
}
