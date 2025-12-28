'use client'

import { useState } from 'react'
import styles from './LoginForm.module.css'

export default function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle login logic here
    console.log('Login:', { username, password })
  }

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginLeft}>
        <div className={styles.abstractBackground}>
          <div className={styles.shape1}></div>
          <div className={styles.shape2}></div>
          <div className={styles.shape3}></div>
          <div className={styles.shape4}></div>
          <div className={styles.dots}></div>
        </div>
      </div>
      <div className={styles.loginRight}>
        <div className={styles.loginForm}>
          <h1 className={styles.welcomeTitle}>Welcome back</h1>
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={styles.input}
                required
              />
            </div>
            
            <div className={styles.inputGroup}>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
              />
              <a href="#forgot" className={styles.forgotLink}>Forgot password?</a>
            </div>
            
            <button type="submit" className={styles.loginButton}>Login</button>
          </form>
          
          <p className={styles.signupText}>
            Don't have an account?{' '}
            <a href="/register" className={styles.signupLink}>Click here</a>
          </p>
        </div>
      </div>
    </div>
  )
}

