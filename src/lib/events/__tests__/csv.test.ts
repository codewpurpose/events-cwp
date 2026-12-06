import { describe, expect, test } from 'vitest'
import { parseCsv } from '../csv'

describe('parseCsv', () => {
  test('splits rows and columns', () => {
    expect(parseCsv('a,b,c\n1,2,3')).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ])
  })

  test('ignores a trailing newline', () => {
    expect(parseCsv('a,b\n1,2\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ])
  })

  test('handles CRLF and lone CR line endings', () => {
    expect(parseCsv('a,b\r\n1,2\r3,4\r\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
      ['3', '4'],
    ])
  })

  test('keeps commas, newlines and escaped quotes inside quoted fields', () => {
    expect(parseCsv('"Hello, world","line1\nline2","say ""hi"""')).toEqual([
      ['Hello, world', 'line1\nline2', 'say "hi"'],
    ])
  })

  test('keeps empty fields', () => {
    expect(parseCsv('a,,c\n,,')).toEqual([
      ['a', '', 'c'],
      ['', '', ''],
    ])
  })

  test('strips a UTF-8 byte order mark', () => {
    expect(parseCsv('﻿Title,Date')).toEqual([['Title', 'Date']])
  })

  test('returns no rows for empty input', () => {
    expect(parseCsv('')).toEqual([])
  })
})
