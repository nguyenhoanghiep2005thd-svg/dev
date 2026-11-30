import HeroBanner from '../components/home/HeroBanner'
import BrandSection from '../components/home/BrandSection'
import PromoStrip from '../components/home/PromoStrip'
import FeaturedProducts from '../components/home/FeaturedProducts'
import NewProducts from '../components/home/NewProducts'
import HotProducts from '../components/home/HotProducts'
import BannerMid from '../components/home/BannerMid'
import WhyUs from '../components/home/WhyUs'
import TrendingSearches from '../components/home/TrendingSearches'
import { useHomeProducts } from '../hooks/useHomeProducts'

export default function HomePage() {
  const { featured, newest, hot, brands, loading } = useHomeProducts()

  return (
    <div className="animate-fade-in">
      <HeroBanner />
      <PromoStrip />
      <BrandSection />
      <TrendingSearches />
      <FeaturedProducts products={featured} brands={brands} loading={loading} />
      <BannerMid />
      <NewProducts products={newest} loading={loading} />
      <HotProducts products={hot} loading={loading} />
      <WhyUs />
    </div>
  )
}
