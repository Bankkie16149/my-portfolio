import { getPortfolioData } from '@/utils/portfolio/getPortfolioData'
import ContentManagerClient from './ContentManagerClient'

export const dynamic = 'force-dynamic'

export default async function AdminContentPage() {
  const initialData = await getPortfolioData({ includeHidden: true })
  return <ContentManagerClient initialData={initialData} />
}
