-- Generated – do not edit.
-- Source: tokens/*.tokens.json, built by `pnpm --filter @samisdat/color-scheme build`.
-- Base: tokyonight moon; surfaces, text, status and syntax groups are
-- replaced with samisdat values (same mapping as the Shiki theme). Terminal
-- colours, diagnostics and the plugin groups below are mapped too.
-- Dark only: the theme sets background=dark.
--
-- Use:   :set rtp^=<path to generated/nvim> | colorscheme samisdat

local t = {
  ["syntax.foreground"] = "#ebcbc5",
  ["syntax.background"] = "#1e142e",
  ["surface.default"] = "#1e142e",
  ["surface.raised"] = "#443a56",
  ["text.emphasis"] = "#fcdcd6",
  ["text.on-ink"] = "#1e142e",
  ["text.default"] = "#ebcbc5",
  ["text.secondary"] = "#ddbeb8",
  ["text.muted"] = "#9f827d",
  ["text.subtle"] = "#c1a29d",
  ["ink.lapis"] = "#bcc6ff",
  ["border.default"] = "#7f7494",
  ["border.muted"] = "#655a79",
  ["border.focus"] = "#01d6d7",
  ["highlight"] = "#443a56",
  ["selection"] = "#0f3778",
  ["match"] = "#ebc603",
  ["match.current"] = "#ff4985",
  ["cursor"] = "#01d6d7",
  ["cursor.text"] = "#1e142e",
  ["link"] = "#01d6d7",
  ["status.success"] = "#4ecc2d",
  ["status.hint"] = "#bcc6ff",
  ["diff.add"] = "#273c23",
  ["diff.delete"] = "#5b1c2b",
  ["status.danger"] = "#ff4985",
  ["status.warning"] = "#ebc603",
  ["status.info"] = "#54beff",
  ["ink.turquoise"] = "#01d6d7",
  ["terminal.ansi0"] = "#443a56",
  ["terminal.ansi1"] = "#ff4985",
  ["terminal.ansi2"] = "#4ecc2d",
  ["terminal.ansi3"] = "#ebc603",
  ["terminal.ansi4"] = "#54beff",
  ["terminal.ansi5"] = "#f696fc",
  ["terminal.ansi6"] = "#01d6d7",
  ["terminal.ansi7"] = "#ebcbc5",
  ["terminal.ansi8"] = "#c1a29d",
  ["terminal.ansi9"] = "#ff7fa0",
  ["terminal.ansi10"] = "#6ce84f",
  ["terminal.ansi11"] = "#ffda3b",
  ["terminal.ansi12"] = "#8bd1ff",
  ["terminal.ansi13"] = "#fdc7ff",
  ["terminal.ansi14"] = "#59fcd1",
  ["terminal.ansi15"] = "#fcdcd6",
  ["syntax.comment"] = "#bcc6ff",
  ["syntax.keyword"] = "#ff4985",
  ["syntax.string"] = "#4ecc2d",
  ["syntax.string-special"] = "#01d6d7",
  ["syntax.number"] = "#4ecc2d",
  ["syntax.constant"] = "#4ecc2d",
  ["syntax.function"] = "#54beff",
  ["syntax.type"] = "#01d6d7",
  ["syntax.variable"] = "#ebcbc5",
  ["syntax.parameter"] = "#ebc603",
  ["syntax.property"] = "#ff985b",
  ["syntax.tag"] = "#f696fc",
  ["syntax.tag-attribute"] = "#ff985b",
  ["syntax.operator"] = "#ddbeb8",
  ["syntax.punctuation"] = "#ddbeb8",
  ["syntax.diff-plus"] = "#4ecc2d",
  ["syntax.diff-minus"] = "#ff4985",
}

vim.o.background = "dark"

local ok, tokyonight = pcall(require, "tokyonight")
if not ok then
  vim.notify("samisdat: tokyonight.nvim is required", vim.log.levels.ERROR)
  return
end

tokyonight.load({
  style = "moon",
  cache = false,
  on_colors = function(c)
    -- surfaces (ADR 0032): editor and sidebars on default, floats, popups and statusline raised
    c.bg = t["surface.default"]
    c.bg_dark = t["surface.default"]
    c.bg_dark1 = t["surface.raised"]
    c.bg_float = t["surface.raised"]
    c.bg_sidebar = t["surface.default"]
    c.bg_popup = t["surface.raised"]
    c.bg_statusline = t["surface.raised"]
    -- CursorLine and references on highlight (= raised), Visual on selection, search via match (on_highlights)
    c.bg_highlight = t["highlight"]
    c.bg_visual = t["selection"]
    c.bg_search = t["match"]
    c.diff.add = t["diff.add"]
    c.diff.delete = t["diff.delete"]
    c.diff.change = t["surface.raised"]
    c.diff.text = t["diff.add"]
    c.fg = t["text.default"]
    c.fg_dark = t["text.secondary"]
    c.fg_float = t["text.default"]
    c.fg_sidebar = t["text.secondary"]
    c.fg_gutter = t["border.muted"]
    c.border = t["border.default"]
    c.border_highlight = t["border.focus"]
    c.dark3 = t["text.muted"]
    c.dark5 = t["text.subtle"]
    c.comment = t["ink.lapis"]
    -- status
    c.error = t["status.danger"]
    c.warning = t["status.warning"]
    c.info = t["status.info"]
    c.hint = t["status.hint"]
  end,
  on_highlights = function(hl, c)
    local s = function(k) return t["syntax." .. k] end
    local set = function(groups, spec) for _, g in ipairs(groups) do hl[g] = spec end end
    set({ "Comment", "@comment", "@comment.documentation" }, { fg = s("comment"), italic = true })
    set({ "Keyword", "Statement", "Conditional", "Repeat", "Exception", "Include", "StorageClass", "PreProc", "Define",
      "@keyword", "@keyword.function", "@keyword.return", "@keyword.import", "@keyword.conditional", "@keyword.repeat",
      "@keyword.exception", "@keyword.storage", "@keyword.modifier", "@keyword.type", "@keyword.coroutine", "@type.qualifier",
      "@keyword.directive", "@keyword.directive.define" }, { fg = s("keyword") })
    set({ "String", "Character", "@string", "@character", "@markup.raw", "@string.documentation" }, { fg = s("string") })
    set({ "SpecialChar", "@string.special", "@string.regexp", "@string.escape", "@character.special", "@string.special.url" }, { fg = s("string-special") })
    set({ "Number", "Float", "Boolean", "@number", "@number.float", "@boolean" }, { fg = s("number") })
    set({ "Constant", "@constant", "@constant.builtin", "@constant.macro" }, { fg = s("constant") })
    set({ "Function", "@function", "@function.call", "@function.method", "@function.method.call", "@function.builtin", "@function.macro",
      "@constructor", "@constructor.tsx" }, { fg = s("function") })
    set({ "Type", "Typedef", "@type", "@type.builtin", "@type.definition" }, { fg = s("type") })
    set({ "Identifier", "@variable" }, { fg = s("variable") })
    set({ "@variable.builtin", "@module.builtin" }, { fg = s("keyword") })
    set({ "@variable.parameter", "@variable.parameter.builtin", "@parameter" }, { fg = s("parameter") })
    set({ "@property", "@variable.member", "@field" }, { fg = s("property") })
    set({ "Tag", "Label", "@tag", "@tag.builtin", "@tag.tsx", "@tag.javascript" }, { fg = s("tag") })
    set({ "@tag.attribute" }, { fg = s("tag-attribute") })
    set({ "Operator", "@operator", "@keyword.operator" }, { fg = s("operator") })
    set({ "Delimiter", "@punctuation", "@punctuation.delimiter", "@punctuation.bracket", "@punctuation.special",
      "@tag.delimiter", "@tag.delimiter.tsx" }, { fg = s("punctuation") })
    set({ "@module", "@namespace" }, { fg = s("variable") })
    set({ "Added", "diffAdded", "@diff.plus" }, { fg = s("diff-plus") })
    set({ "Removed", "diffRemoved", "@diff.minus" }, { fg = s("diff-minus") })
    -- Search on ink fills with text.on-ink; word highlights keep syntax colors on highlight; cursor ink differs (ADR 0032)
    set({ "LspReferenceText", "LspReferenceRead", "LspReferenceWrite", "IlluminatedWordText", "IlluminatedWordRead",
      "IlluminatedWordWrite", "illuminatedWord", "illuminatedCurWord", "MiniCursorword", "MiniCursorwordCurrent" }, { bg = t["highlight"] })
    set({ "Search" }, { fg = t["text.on-ink"], bg = t["match"] })
    set({ "IncSearch", "CurSearch" }, { fg = t["text.on-ink"], bg = t["match.current"], bold = true })
    set({ "Cursor", "lCursor", "CursorIM", "TermCursor" }, { fg = t["cursor.text"], bg = t["cursor"] })
    set({ "MatchParen" }, { fg = t["text.emphasis"], bold = true, underline = true })
    set({ "LineNr", "LineNrAbove", "LineNrBelow" }, { fg = t["text.subtle"] })
    set({ "NonText", "Whitespace", "SpecialKey" }, { fg = t["text.muted"] })
    set({ "PmenuSel", "BlinkCmpMenuSelection", "SnacksPickerListCursorLine", "FzfLuaCursorLine" }, { bg = t["selection"] }) -- row picked in a float; CursorLine stays highlight
    set({ "PmenuMatchSel" }, { fg = t["status.info"], bg = t["selection"] })
    set({ "Folded" }, { fg = t["status.info"], bg = t["highlight"] })
    -- diagnostics
    set({ "DiagnosticError", "DiagnosticVirtualTextError" }, { fg = c.error })
    set({ "DiagnosticWarn", "DiagnosticVirtualTextWarn" }, { fg = c.warning })
    set({ "DiagnosticInfo", "DiagnosticVirtualTextInfo" }, { fg = c.info })
    set({ "DiagnosticHint", "DiagnosticVirtualTextHint" }, { fg = c.hint })
    set({ "DiagnosticUnderlineError" }, { undercurl = true, sp = c.error })
    set({ "DiagnosticUnderlineWarn" }, { undercurl = true, sp = c.warning })
    set({ "DiagnosticUnderlineInfo" }, { undercurl = true, sp = c.info })
    set({ "DiagnosticUnderlineHint" }, { undercurl = true, sp = c.hint })
    set({ "DiagnosticSignError" }, { fg = c.error })
    set({ "DiagnosticSignWarn" }, { fg = c.warning })
    set({ "DiagnosticSignInfo" }, { fg = c.info })
    set({ "DiagnosticSignHint" }, { fg = c.hint })
    -- gitsigns.nvim
    set({ "GitSignsAdd", "GitSignsAddNr", "GitSignsAddLn" }, { fg = t["status.success"] })
    set({ "GitSignsChange", "GitSignsChangeNr", "GitSignsChangeLn" }, { fg = t["status.info"] })
    set({ "GitSignsDelete", "GitSignsDeleteNr", "GitSignsDeleteLn" }, { fg = t["status.danger"] })
    -- telescope.nvim
    set({ "TelescopeNormal" }, { fg = t["text.default"], bg = t["surface.default"] })
    set({ "TelescopeBorder" }, { fg = t["border.default"] })
    set({ "TelescopeSelection", "TelescopeSelectionCaret" }, { bg = t["selection"], fg = t["text.default"] })
    set({ "TelescopePromptPrefix" }, { fg = t["status.info"] })
    set({ "TelescopeMatching" }, { fg = t["status.info"], bold = true })
    -- fzf-lua
    set({ "FzfLuaNormal" }, { fg = t["text.default"], bg = t["surface.default"] })
    set({ "FzfLuaBorder" }, { fg = t["border.default"] })
    set({ "FzfLuaFzfMatch" }, { fg = t["status.info"], bold = true })
    -- snacks.nvim
    set({ "SnacksNotifierInfo" }, { fg = t["status.info"] })
    set({ "SnacksNotifierWarn" }, { fg = t["status.warning"] })
    set({ "SnacksNotifierError" }, { fg = t["status.danger"] })
    set({ "SnacksPickerMatch" }, { fg = t["status.info"], bold = true })
    set({ "SnacksIndent" }, { fg = t["border.muted"] })
    -- trouble.nvim
    set({ "TroubleNormal" }, { fg = t["text.default"], bg = t["surface.default"] })
    set({ "TroubleText" }, { fg = t["text.default"] })
    set({ "TroubleCount" }, { fg = t["text.secondary"] })
    set({ "TroubleError" }, { fg = t["status.danger"] })
    set({ "TroubleWarning" }, { fg = t["status.warning"] })
    set({ "TroubleInformation" }, { fg = t["status.info"] })
    set({ "TroubleHint" }, { fg = t["status.hint"] })
    -- lazy.nvim
    set({ "LazyNormal" }, { fg = t["text.default"], bg = t["surface.default"] })
    set({ "LazyButton" }, { fg = t["text.default"], bg = t["surface.raised"] })
    set({ "LazyButtonActive" }, { fg = t["text.default"], bg = t["highlight"] })
    set({ "LazyH1" }, { fg = t["status.info"], bold = true })
    set({ "LazyProgressDone" }, { fg = t["status.success"] })
    set({ "LazyProgressTodo" }, { fg = t["border.muted"] })
    -- which-key.nvim
    set({ "WhichKey" }, { fg = t["status.info"] })
    set({ "WhichKeyGroup" }, { fg = t["ink.turquoise"] })
    set({ "WhichKeyDesc" }, { fg = t["text.default"] })
    set({ "WhichKeySeparator" }, { fg = t["border.muted"] })
    set({ "WhichKeyFloat" }, { bg = t["surface.default"] })
    set({ "WhichKeyBorder" }, { fg = t["border.default"] })
    -- markdown markup (tree-sitter + legacy vim syntax)
    set({ "@markup.heading", "@markup.heading.1", "@markup.heading.2", "@markup.heading.3",
      "@markup.heading.4", "@markup.heading.5", "@markup.heading.6", "markdownH1", "markdownH2",
      "markdownH3", "markdownH4", "markdownH5", "markdownH6" }, { fg = s("function"), bold = true })
    set({ "@markup.strong", "markdownBold" }, { bold = true })
    set({ "@markup.italic", "markdownItalic" }, { italic = true })
    set({ "@markup.strikethrough" }, { strikethrough = true })
    set({ "@markup.link", "@markup.link.label", "@markup.link.url", "markdownLinkText", "markdownUrl" },
      { fg = t["link"], underline = true })
    set({ "@markup.list", "@markup.list.checked", "@markup.list.unchecked", "markdownListMarker" },
      { fg = s("punctuation") })
    set({ "@markup.raw", "@markup.raw.block", "markdownCode", "markdownCodeBlock" }, { fg = s("string") })
    set({ "@markup.quote" }, { fg = t["text.muted"], italic = true })
  end,
})

vim.g.terminal_color_0 = t["terminal.ansi0"]
vim.g.terminal_color_1 = t["terminal.ansi1"]
vim.g.terminal_color_2 = t["terminal.ansi2"]
vim.g.terminal_color_3 = t["terminal.ansi3"]
vim.g.terminal_color_4 = t["terminal.ansi4"]
vim.g.terminal_color_5 = t["terminal.ansi5"]
vim.g.terminal_color_6 = t["terminal.ansi6"]
vim.g.terminal_color_7 = t["terminal.ansi7"]
vim.g.terminal_color_8 = t["terminal.ansi8"]
vim.g.terminal_color_9 = t["terminal.ansi9"]
vim.g.terminal_color_10 = t["terminal.ansi10"]
vim.g.terminal_color_11 = t["terminal.ansi11"]
vim.g.terminal_color_12 = t["terminal.ansi12"]
vim.g.terminal_color_13 = t["terminal.ansi13"]
vim.g.terminal_color_14 = t["terminal.ansi14"]
vim.g.terminal_color_15 = t["terminal.ansi15"]

vim.g.colors_name = "samisdat"
