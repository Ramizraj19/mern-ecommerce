import { useParams } from 'react-router-dom'
import Products from './Products'

const CategoryProducts = () => {
  const { category } = useParams()
  
  return <Products categoryFilter={decodeURIComponent(category)} />
}

export default CategoryProducts