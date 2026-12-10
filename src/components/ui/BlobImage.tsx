import { useEffect, useRef, type ComponentProps } from 'react'

/** Mostra uma imagem que só existe na memória. O endereço temporário é liberado quando ela muda ou sai da tela. */
export function BlobImage({ blob, alt, ...props }: Omit<ComponentProps<'img'>, 'src'> & { blob: Blob; alt: string }) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(blob)
    if (ref.current) ref.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return <img ref={ref} alt={alt} {...props} />
}
