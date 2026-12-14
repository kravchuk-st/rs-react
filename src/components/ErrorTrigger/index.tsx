import { useState } from 'react';

// Demo control for the Error Boundary: throws during render on click.
export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered from the demo button');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}
