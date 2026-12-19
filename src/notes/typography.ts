const NBSP = '\u00A0'
const SPACE_BEFORE_UNIT = /(?<=\d) (?=(?:g|kg|mg|ml|l|kcal|kJ|Kč|min|h|km|m|cm|mm|%|°C)(?![\p{L}\d]))/gu
const SPACE_BETWEEN_THOUSANDS = /(?<=\d) (?=\d{3}(?!\d))/g

function keepNumbersTogether(text: string): string {
  return text.replace(SPACE_BEFORE_UNIT, NBSP).replace(SPACE_BETWEEN_THOUSANDS, NBSP)
}

type MarkdownNode = { type: string; value?: string; children?: MarkdownNode[] }

function keepNumbersTogetherInText(node: MarkdownNode): void {
  if (node.type === 'text' && node.value) node.value = keepNumbersTogether(node.value)
  node.children?.forEach(keepNumbersTogetherInText)
}

export function remarkKeepNumbersTogether() {
  return keepNumbersTogetherInText
}
