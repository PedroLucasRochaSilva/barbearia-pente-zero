import { Image } from 'lucide-react'
import { useRef, type ComponentProps } from 'react'
import { Button } from '@/components/ui/Button'

interface PhotoPickerProps extends Omit<ComponentProps<typeof Button>, 'onClick'> {
  onPick: (file: File) => void
}

export function PhotoPicker({ onPick, children = 'Enviar foto da galeria', ...props }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <Button {...props} onClick={() => input.current?.click()}>
        <Image aria-hidden="true" className="size-5" />
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Permite escolher o mesmo arquivo de novo.
          event.target.value = ''
          if (file) onPick(file)
        }}
      />
    </>
  )
}
