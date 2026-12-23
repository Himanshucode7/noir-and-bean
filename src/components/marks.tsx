import type { Diet } from '@/content/menu'
import { site } from '@/content/site.config'
import { DIET_LABEL } from '@/lib/menu'
import { cx } from '@/lib/client'

/** The name set as a wordmark: small capitals in the display face, the ampersand in gold italic. */
export function Wordmark({ className }: { className?: string }) {
  const [first, second] = site.brand.wordmark
  return (
    <span className={cx('wordmark', className)}>
      {first} <span className="wordmark__amp">&amp;</span> {second}
    </span>
  )
}

/** A price in whole rupees. `bare` drops the sign, as on the printed menu. */
export function Price({ amount, bare = false, className }: { amount: number; bare?: boolean; className?: string }) {
  const figures = amount >= 1000 ? `${Math.floor(amount / 1000)},${String(amount % 1000).padStart(3, '0')}` : String(amount)
  return (
    <span className={cx('t-price', className)}>
      <span className="visually-hidden">₹</span>
      {bare ? null : (
        <span className="rupee" aria-hidden="true">
          ₹
        </span>
      )}
      {figures}
    </span>
  )
}

/** The Indian food mark: a green dot in a square for vegetarian, a brown triangle for egg and non-vegetarian. */
export function DietMark({ diet }: { diet: Diet }) {
  const shape = diet === 'vegan' ? 'veg' : diet
  return (
    <>
      <span className={cx('diet', `diet--${shape}`)} aria-hidden="true" />
      <span className="visually-hidden">{DIET_LABEL[diet]}. </span>
    </>
  )
}
