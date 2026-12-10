import { cx } from '@/lib/cx'
import { photoInfo, srcSetOf } from '@/lib/photos'

interface PhotoProps {
  name: string
  /** Vazio quando a foto só repete o que o texto ao lado já diz. */
  alt: string
  sizes: string
  /** Só para a imagem principal da primeira tela. */
  priority?: boolean
  className?: string
}

/** Foto em WebP com larguras e dimensões vindas de scripts/otimizar-fotos.py. */
export function Photo({ name, alt, sizes, priority = false, className }: PhotoProps) {
  const { larguras, w, h } = photoInfo(name)
  return (
    <img
      src={`/fotos/${name}-${larguras[0]}.webp`}
      srcSet={srcSetOf(name)}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={cx('bg-grafite object-cover', className)}
    />
  )
}
