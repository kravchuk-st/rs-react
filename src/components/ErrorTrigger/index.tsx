import { useState } from 'react';
import styles from './style.module.scss';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from the demo button');
  }

  return (
    <button className={styles.btn} type="button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}
