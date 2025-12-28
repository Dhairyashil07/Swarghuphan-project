'use client'

import { useState, useEffect } from 'react'
import styles from './RegisterForm.module.css'

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        Admissiondate: new Date().toISOString().split('T')[0],
        branch: 'Karamveer nagar satara',
        formNo: '', // Will be fetched
        name: '',
        address: '',
        phone: new Array(10).fill(''),
        dob: '',
        age: '',
        email: '',
        instrumentalSubject: '',
        danceSubject: '',
        vocalSubject: '',
        educationalActivities: '',
        joiningDate: '',
        signatures: {
            student: '',
            parent: '',
            teacher: ''
        },
        termsAgreed: false,
        paymentMode: 'full', // 'full' or 'installment'
        amountPaying: 10000,
        transactionId: '',
        isSubmitted: false
    })

    const handlePaymentModeChange = (mode: 'full' | 'installment') => {
        setFormData(prev => ({
            ...prev,
            paymentMode: mode,
            amountPaying: mode === 'full' ? 10000 : 2500 // Min 3 months equiv
        }))
    }

    useEffect(() => {
        const fetchFormNo = async () => {
            if (!formData.branch) return
            try {
                const res = await fetch(`/api/getNextFormNo?branch=${encodeURIComponent(formData.branch)}`)
                const data = await res.json()
                if (data.formNo) {
                    setFormData(prev => ({ ...prev, formNo: data.formNo }))
                }
            } catch (err) {
                console.error('Failed to fetch form no', err)
            }
        }
        fetchFormNo()
    }, [formData.branch])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.termsAgreed) {
            alert('Please agree to the terms and conditions')
            return
        }

        // Payment Validation
        if (!formData.transactionId) {
            alert('Please complete the payment and enter Transaction ID')
            return
        }

        if (formData.paymentMode === 'installment' && formData.amountPaying < 2500) {
            alert('Minimum initial payment for installment is ₹2500')
            return
        }

        // Prepare data for API
        const instruments: string[] = formData.instrumentalSubject ? [formData.instrumentalSubject] : []
        const mainStyles: string[] = formData.danceSubject ? [formData.danceSubject] : []

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    instruments,
                    mainStyles
                })
            })

            const data = await res.json()

            if (res.ok) {
                // Show Success Modal
                setFormData(prev => ({ ...prev, isSubmitted: true }))
                console.log('Form submitted:', data)

                // Redirect to invoice after short delay or via button
                // We'll store the studentId to redirect
                localStorage.setItem('lastStudentId', data.studentId)
            } else {
                alert('Registration failed: ' + data.error)
            }
        } catch (error) {
            console.error('Submission error:', error)
            alert('An error occurred during submission.')
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handlePhoneChange = (index: number, value: string) => {
        if (value.length > 1) return // Only allow 1 digit
        const newPhone = [...formData.phone]
        newPhone[index] = value
        setFormData(prev => ({ ...prev, phone: newPhone }))

        // Auto-focus next input
        if (value && index < 9) {
            const nextInput = document.getElementById(`phone-${index + 1}`)
            nextInput?.focus()
        }
    }



    return (
        <div className={styles.pageWrapper} >
            <div className={styles.mainContainer}>
                <div className={styles.imageSection}>
                    <div className={styles.imageOverlay}>
                        <h2>Welcome to Swargumphan</h2>
                        <p>Begin your musical journey with us</p>
                    </div>
                </div>

                <div className={styles.formSection}>
                    <div className={styles.header}>
                        <h1 className={styles.orgName}>Swargumphan Classes</h1>
                        <h2 className={styles.formTitle}>Admission Form</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Branch</label>
                            <select
                                name="branch"
                                value={formData.branch}
                                onChange={handleChange}
                                className={styles.input}
                            >
                                <option value="Karamveer nagar satara">Karamveer nagar satara</option>
                                <option value="Godoli satara">Godoli satara</option>
                                <option value="Krantismurti satara">Krantismurti satara</option>
                                <option value="Karad">Karad</option>
                            </select>
                        </div>

                        <div className={styles.row}>
                            <div className={styles.col}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Admission Date</label>
                                    <input
                                        type="date"
                                        name="Admissiondate"
                                        value={formData.Admissiondate}
                                        onChange={handleChange}
                                        className={styles.input}
                                    />
                                </div>
                            </div>
                            <div className={styles.col}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Form No.</label>
                                    <input
                                        type="text"
                                        value={formData.formNo}
                                        readOnly
                                        className={styles.input}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Address</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Phone</label>
                            <div className={styles.phoneInputs}>
                                {formData.phone.map((digit, index) => (
                                    <input
                                        key={index}
                                        id={`phone-${index}`}
                                        type="text"
                                        value={digit}
                                        onChange={(e) => handlePhoneChange(index, e.target.value)}
                                        className={styles.digitInput}
                                        maxLength={1}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className={styles.row}>
                            <div className={styles.col}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Date of Birth</label>
                                    <input
                                        type="date"
                                        name="dob"
                                        value={formData.dob}
                                        onChange={handleChange}
                                        className={styles.input}
                                    />
                                </div>
                            </div>
                            <div className={styles.col}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        value={formData.age}
                                        onChange={handleChange}
                                        className={styles.input}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Email ID</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={styles.input}
                            />
                        </div>

                        <h3 className={styles.sectionTitle}>Music Preferences</h3>

                        <div className={styles.musicGrid}>
                            <div className={styles.musicCategory}>
                                <h4>Instrumental</h4>
                                <select
                                    name="instrumentalSubject"
                                    value={formData.instrumentalSubject}
                                    onChange={handleChange}
                                    className={styles.input}
                                >
                                    <option value="">Select Instrument</option>
                                    <option value="Tabla">Tabla</option>
                                    <option value="Harmonium">Harmonium</option>
                                    <option value="Satar">Satar</option>
                                    <option value="Basri">Basri</option>
                                </select>
                            </div>

                            <div className={styles.musicCategory}>
                                <h4>Indian classical vocal</h4>
                                <select
                                    name="vocalSubject"
                                    value={formData.vocalSubject}
                                    onChange={handleChange}
                                    className={styles.input}
                                >
                                    <option value="">Select Vocal Style</option>
                                    <option value="Hindustani Classical Vocal">Hindustani Classical Vocal</option>
                                    <option value="Maharashtrian Bhajan">Maharashtrian Bhajan</option>
                                    <option value="Light Music">Light Music</option>
                                </select>
                            </div>

                            <div className={styles.musicCategory}>
                                <h4>Dance</h4>
                                <select
                                    name="danceSubject"
                                    value={formData.danceSubject}
                                    onChange={handleChange}
                                    className={styles.input}
                                >
                                    <option value="">Select Dance Style</option>
                                    <option value="Bharatnatyam">Bharatnatyam</option>
                                    <option value="Kathak">Kathak</option>
                                </select>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Educational  / Job Details</label>
                            <input
                                type="text"
                                name="educationalActivities"
                                value={formData.educationalActivities}
                                onChange={handleChange}
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Joining Date</label>
                            <input
                                type="date"
                                name="joiningDate"
                                value={formData.joiningDate}
                                onChange={handleChange}
                                className={styles.input}
                            />
                        </div>

                        {/* Payment / Donation Section */}
                        <div className={styles.paymentSection}>
                            <h3 className={styles.paymentTitle}>Donation & Fees</h3>

                            <div className={styles.paymentOptions}>
                                <label className={`${styles.paymentOptionLabel} ${formData.paymentMode === 'full' ? styles.selected : ''}`}>
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        checked={formData.paymentMode === 'full'}
                                        onChange={() => handlePaymentModeChange('full')}
                                        className={styles.radioInput}
                                        style={{ accentColor: '#ff3333', width: '20px', height: '20px' }}
                                    />
                                    <div>
                                        <strong>One Time Full Donation</strong>
                                        <div style={{ fontSize: '0.9rem', color: '#ccc' }}>1 Year Membership (₹10,000)</div>
                                    </div>
                                </label>

                                <label className={`${styles.paymentOptionLabel} ${formData.paymentMode === 'installment' ? styles.selected : ''}`}>
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        checked={formData.paymentMode === 'installment'}
                                        onChange={() => handlePaymentModeChange('installment')}
                                        className={styles.radioInput}
                                        style={{ accentColor: '#ff3333', width: '20px', height: '20px' }}
                                    />
                                    <div>
                                        <strong>3 Installments</strong>
                                        <div style={{ fontSize: '0.9rem', color: '#ccc' }}>Pay min ₹2,500 now</div>
                                    </div>
                                </label>
                            </div>

                            <div className={styles.amountDisplay}>
                                {formData.paymentMode === 'full' ? (
                                    <span>Total Amount to Pay: ₹10,000</span>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <label style={{ fontSize: '1rem', color: '#ddd' }}>Enter Installment Amount (Min ₹2500):</label>
                                        <input
                                            type="number"
                                            value={formData.amountPaying}
                                            onChange={(e) => setFormData(prev => ({ ...prev, amountPaying: Number(e.target.value) }))}
                                            className={styles.input}
                                            min="2500"
                                            style={{ textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className={styles.qrContainer}>
                                <div className={styles.qrPlaceholder}>
                                    QR CODE
                                </div>
                                <div className={styles.upiId}>
                                    UPI ID: swargumphan@upi
                                </div>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Scan with PhonePe / GPay / Paytm</p>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Transaction ID</label>
                                <input
                                    type="text"
                                    name="transactionId"
                                    value={formData.transactionId}
                                    onChange={(e) => setFormData(prev => ({ ...prev, transactionId: e.target.value }))}
                                    placeholder="Enter Transaction ID / UTR Number"
                                    className={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.termsSection}>
                            <h3 className={styles.sectionTitle} style={{ marginTop: 0 }}>Terms & Conditions</h3>
                            <ul className={styles.termsList}>
                                <li>Admissions allowed above age 7.</li>
                                <li>Minimum 2 months' fee should be paid.</li>
                                <li>No concession for absents or discontinuation.</li>
                                <li>Discipline and timely presence are essential.</li>
                                <li>Practice daily for 45 to 60 minutes.</li>
                                <li>10% discount on annual payment.</li>
                            </ul>

                            <label className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    checked={formData.termsAgreed}
                                    onChange={(e) => setFormData(prev => ({ ...prev, termsAgreed: e.target.checked }))}
                                    className={styles.checkbox}
                                />
                                I understand all the rules and regulations.
                            </label>
                        </div>

                        <button type="submit" className={styles.submitBtn}>
                            Submit Admission Form
                        </button>
                    </form>
                </div>
            </div>
            {formData.isSubmitted && (
                <div className={styles.successOverlay}>
                    <div className={styles.successContent}>
                        <div className={styles.successIcon}>✓</div>
                        <h2>Admission Successful!</h2>
                        <p>Your admission form and payment of ₹{formData.amountPaying} have been successfully received.</p>
                        <p style={{ marginTop: '20px', fontSize: '1rem', color: '#888' }}>Redirecting to dashboard...</p>
                        <button
                            onClick={() => window.location.href = '/'}
                            className={styles.submitBtn}
                            style={{ marginTop: '30px' }}
                        >
                            Back to Home
                        </button>
                        <button
                            onClick={() => {
                                const id = localStorage.getItem('lastStudentId')
                                if (id) window.location.href = `/invoice/${id}`
                                else window.location.href = '/'
                            }}
                            className={styles.submitBtn}
                            style={{ marginTop: '10px', backgroundColor: '#4CAF50' }}
                        >
                            Download Invoice
                        </button>
                    </div>
                </div>
            )}
        </div >
    )
}
