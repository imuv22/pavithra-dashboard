
import React, { useEffect, useState } from 'react';
import styles from './loader.module.css';

const Loader = () => {
    const messages = ['Loading', 'Loading.', 'Loading..', 'Loading...'];
    const [message, setMessage] = useState(messages[0]);

    useEffect(() => {
        let i = 0;

        const interval = setInterval(() => {
            i = (i + 1) % messages.length;
            setMessage(messages[i]);
        }, 500);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className={styles.loaderCont}>
            <div className={styles.loader}></div>
            <p className={styles.loaderText}>{message}</p>
        </div>
    );
};

export default Loader;
