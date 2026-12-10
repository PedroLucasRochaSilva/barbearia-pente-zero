import { describe, expect, it } from 'vitest'
import { parseMoney } from '@/domain/money'
import { formatPhone, phoneDigits, validateName, validatePhone } from '@/domain/validation'

describe('telefone', () => {
  it('formata celular e fixo', () => {
    expect(formatPhone('81912345678')).toBe('(81) 91234-5678')
    expect(formatPhone('8132345678')).toBe('(81) 3234-5678')
    expect(formatPhone('81')).toBe('(81')
  })
  it('aceita número colado com +55', () => {
    expect(phoneDigits('+55 (81) 91234-5678')).toBe('81912345678')
  })
  it('recusa números incompletos ou impossíveis', () => {
    for (const bad of ['', '123', '(81) 1234-5678', '(01) 91234-5678', '(81) 81234-5678']) {
      expect(validatePhone(bad), bad).not.toBeNull()
    }
    expect(validatePhone('(81) 91234-5678')).toBeNull()
  })
})

describe('nome', () => {
  it('aceita acentos e recusa vazio ou só símbolos', () => {
    expect(validateName('Zé')).toBeNull()
    expect(validateName('   ')).not.toBeNull()
    expect(validateName('12')).not.toBeNull()
  })
})

describe('preço', () => {
  it('lê os formatos usados no Brasil', () => {
    expect(parseMoney('45')).toBe(4500)
    expect(parseMoney('R$ 45,50')).toBe(4550)
    expect(parseMoney('1.200,00')).toBe(120000)
  })
  it('recusa texto, negativo e formato ambíguo', () => {
    for (const bad of ['', 'abc', '-5', '1.200']) expect(parseMoney(bad), bad).toBeNull()
  })
})
