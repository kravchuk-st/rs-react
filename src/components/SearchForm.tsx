import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { buildSearch } from '../lib/page';

interface SearchFormProps {
  initialValue: string;
}

export function SearchForm({ initialValue }: SearchFormProps) {
  const navigate = useNavigate();
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A new search always starts from page 1 and closes any open details.
    void navigate({ pathname: '/characters', search: buildSearch(1, value) });
  };

  return (
    <search className="search">
      <form className="search__form" onSubmit={handleSubmit}>
        <label htmlFor="character-search">Search by name</label>
        <input
          id="character-search"
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
