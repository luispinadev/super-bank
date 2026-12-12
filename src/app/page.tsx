import Image from 'next/image';
import { Container } from '@mui/material';
import styles from './page.module.css';

export default function Home() {
  return (
    <Container className={styles.page}>
      <main className={styles.main}>
        <Image
          className={styles.logo}
          src="/logo.svg"
          alt="Super Bank logo"
          width={227}
          height={56}
        />
        {/* account header with current balance across accounts */}
        {/* left side: account data */}
        {/* right side: transaction ledger */}
        <div className={styles.intro}>
          <h1>
            To get started, edit the{' '}
            <code className={styles.code}>page.tsx</code> file.
          </h1>
        </div>
      </main>
    </Container>
  );
}
