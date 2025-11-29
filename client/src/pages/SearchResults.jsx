import { useSearchParams } from 'react-router-dom'
import Products from './Products'

const SearchResults = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')
  
  return <Products searchQuery={query} />
}

export default SearchResults