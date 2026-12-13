/**
 * Browser half of the Quick-ask panel.
 *
 * Stage 1 declares a right-Sidebar tab type through ctx.sidebarRightTabs, so the
 * panel becomes a normal dockable, resizable, splittable tab of the right column.
 * Stage 2 supplies its body in the keyed `sidebar.right.pane.tab` seat. A
 * `conversation.chat.selection-actions` entry turns selected answer text into a
 * question that the panel picks up and asks on its own.
 */
window.__ModuleLoader__.load({
  id: '@chen0v0/dsh-quick-ask',
  factory: function (require) {
    var React = require('react')
    var h = React.createElement

    var PACKAGE = '@chen0v0/dsh-quick-ask'
    var KIND = 'quick-ask'
    var STORE = 'dsh.quick-ask.v1'
    var BASE = '/api/quick-ask'

    var FALLBACK = {
      en: {
        title: 'Quick ask',
        ask: 'Ask',
        stop: 'Stop',
        clear: 'Clear',
        explain: 'Explain',
        placeholder: 'Ask about a term or sentence you do not know…',
        empty: 'Ask about an unfamiliar term here, or select text in an answer and press Explain.',
        thinking: 'Thinking…',
        noModels: 'No configured model is reachable. Sign in or add a model in Settings, then reopen this panel.',
        refresh: 'Refresh',
        noModel: 'no models yet',
        model: 'Model',
        signedOut: 'Not signed in to DeepSeek, so its models are unavailable. Sign in under the avatar at the bottom left → Settings → Account, then press Refresh. Note: this route spends your DeepSeek platform balance — it is not the free chat.deepseek.com quota.',
        usage: 'Usage',
        save: 'Save',
        saveAs: 'Save as',
        nothingToSave: 'Nothing to save yet — ask something first.',
        failed: 'Failed',
        note: 'Independent of this conversation: answers stay in this panel.',
      },
      zh: {
        title: '快捷问答',
        ask: '提问',
        stop: '停止',
        clear: '清空',
        explain: '解释',
        placeholder: '输入看不懂的名词或句子…',
        empty: '在这里提问不熟悉的名词，或在回答里选中文字后点「解释」。',
        thinking: '思考中…',
        noModels: '没有可用的模型：请先在设置里登录或配置模型，再重新打开本面板。',
        refresh: '刷新',
        noModel: '暂无模型',
        model: '模型',
        signedOut: '未登录 DeepSeek 账号，所以它的模型不可用。点左下角头像 → 设置 → 账号 登录后，再按「刷新」。注意：这条路由消耗你的 DeepSeek 平台余额，不是网页版的免费聊天额度。',
        usage: '查看用量',
        save: '保存',
        saveAs: '保存为',
        nothingToSave: '还没有可保存的问答：先提一个问题。',
        failed: '失败',
        note: '与当前对话无关：问答只保留在本面板。',
      },
    }

    var CSS = [
      '.qa{display:flex;flex-direction:column;height:100%;min-height:0;gap:10px;padding:12px 14px 14px;box-sizing:border-box;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;}',
      '.qa-bar{display:flex;align-items:center;gap:2px;flex:0 0 auto;}',
      '.qa-chip{position:relative;flex:1 1 auto;min-width:0;}',
      '.qa-chip-fit{flex:0 1 auto;}',
      '.qa-chip::after{content:"";position:absolute;right:8px;top:50%;width:6px;height:6px;margin-top:-4px;border-right:1.5px solid var(--dsw-alias-label-secondary);border-bottom:1.5px solid var(--dsw-alias-label-secondary);transform:rotate(45deg);pointer-events:none;}',
      '.qa-select{appearance:none;-webkit-appearance:none;display:block;width:100%;height:28px;margin:0;padding:0 20px 0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;}',
      '.qa-select:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.qa-select:focus-visible{outline:1px solid var(--dsw-alias-brand-primary);outline-offset:-1px;}',
      '.qa-select:disabled{cursor:default;opacity:0.55;}',
      '.qa-select option,.qa-select optgroup{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-overlay);}',
      '.qa-mini{width:auto;min-width:104px;}',
      '.qa-icon{flex:0 0 auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;text-decoration:none;}',
      '.qa-icon:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.qa-icon:active:not(:disabled){background:var(--dsw-alias-bg-layer-1);}',
      '.qa-icon:disabled{opacity:0.4;cursor:default;}',
      '.qa-icon svg{width:15px;height:15px;display:block;}',
      '.qa-dl{display:none;}',
      '.qa-export{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex:0 0 auto;}',
      '.qa-label{font-size:11px;color:var(--dsw-alias-label-secondary);}',
      '.qa-log{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:20px;padding:2px 2px 8px 0;}',
      '.qa-item{display:flex;flex-direction:column;gap:6px;}',
      '.qa-time{align-self:flex-end;font-size:10px;line-height:1.4;color:var(--dsw-alias-label-secondary);opacity:0.85;font-variant-numeric:tabular-nums;}',
      '.qa-q{align-self:flex-end;max-width:86%;padding:8px 12px;box-sizing:border-box;border-radius:14px 14px 5px 14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}',
      '.qa-a{align-self:flex-start;max-width:100%;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}',
      '.qa-text{white-space:pre-wrap;line-height:1.75;font-size:13px;}',
      '.qa-q .qa-text{font-weight:500;line-height:1.6;}',
      '.qa-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.8;padding:0 18px;}',
      '.qa-empty svg{width:26px;height:26px;opacity:0.5;}',
      '.qa-err{display:flex;align-items:flex-start;gap:7px;font-size:12px;line-height:1.55;color:var(--dsw-alias-state-error-primary);}',
      '.qa-err::before{content:"";flex:0 0 auto;width:6px;height:6px;margin-top:6px;border-radius:50%;background:var(--dsw-alias-state-error-primary);}',
      '.qa-typing{display:inline-flex;align-items:center;gap:4px;height:20px;padding-left:2px;}',
      '.qa-typing i{width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-label-secondary);animation:qa-blink 1.15s ease-in-out infinite;}',
      '.qa-typing i:nth-child(2){animation-delay:0.16s;}',
      '.qa-typing i:nth-child(3){animation-delay:0.32s;}',
      '@keyframes qa-blink{0%,55%,100%{opacity:0.25;transform:translateY(0)}25%{opacity:0.85;transform:translateY(-2px)}}',
      '@media (prefers-reduced-motion: reduce){.qa-typing i{animation:none;opacity:0.5}}',
      '.qa-caret{display:inline-block;width:2px;height:14px;margin-left:2px;vertical-align:-2px;background:var(--dsw-alias-brand-primary);animation:qa-blink 1s steps(2,end) infinite;}',
      '.qa-card{flex:0 0 auto;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden;}',
      '.qa-card:focus-within{border-color:var(--dsw-alias-border-l2);}',
      '.qa-input{display:block;width:100%;box-sizing:border-box;min-height:54px;max-height:30vh;resize:none;padding:9px 11px 2px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;line-height:1.55;}',
      '.qa-input:focus{outline:none;}',
      '.qa-input::placeholder{color:var(--dsw-alias-label-secondary);}',
      '.qa-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 6px 6px 10px;}',
      '.qa-note{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.4;}',
      '.qa-send{flex:0 0 auto;height:26px;padding:0 13px;border:0;border-radius:13px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font:inherit;font-size:12px;font-weight:600;cursor:pointer;}',
      '.qa-send:hover:not(:disabled){filter:brightness(1.07);}',
      '.qa-send:disabled{opacity:0.45;cursor:default;}',
      '.qa-stop{flex:0 0 auto;height:26px;padding:0 12px;border:0;border-radius:13px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;}',
      '.qa-stop:hover{color:var(--dsw-alias-label-primary);}',
      '.qa-hint{display:flex;align-items:flex-start;gap:7px;padding:7px 9px;border-radius:10px;background:var(--dsw-alias-bg-layer-1);font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary);}',
      '.qa-link{flex:0 0 auto;color:var(--dsw-alias-brand-primary);text-decoration:none;}',
      '.qa-link:hover{text-decoration:underline;}',
      '.qa-sel{display:inline-flex;align-items:center;height:22px;padding:0 8px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer;border-radius:6px;}',
      '.qa-sel:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.qa-p{margin:0 0 8px;}',
      '.qa-p:last-child{margin-bottom:0;}',
      '.qa-list{margin:0 0 8px;padding-left:19px;}',
      '.qa-list:last-child{margin-bottom:0;}',
      '.qa-list li{margin:3px 0;}',
      '.qa-list li::marker{color:var(--dsw-alias-label-secondary);}',
      '.qa-h{font-weight:600;margin:2px 0 6px;}',
      '.qa-quote{margin:0 0 8px;padding-left:9px;border-left:2px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);}',
      '.qa-hr{height:1px;margin:10px 0;background:var(--dsw-alias-border-l1);}',
      '.qa-pre{margin:0 0 8px;padding:9px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);overflow:auto;white-space:pre;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;line-height:1.6;}',
      '.qa-a code{padding:1px 5px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;}',
      '.qa-a strong{font-weight:600;}',
    ].join('\n')

    /* ---- one channel between the pill entry and the panel ---- */

    var listeners = new Set()

    function publish(value) {
      var _a = Array.from(listeners)
      for (var _i = 0; _i < _a.length; _i++) {
        try {
          _a[_i](value)
        } catch (error) {
          console.error(error)
        }
      }
    }

    function subscribe(fn) {
      listeners.add(fn)
      return function () {
        listeners.delete(fn)
      }
    }

    function makeText(ctx, namespace) {
      var locale = ctx && ctx.get ? ctx.get('locale') : null
      var t = locale && locale.bind ? locale.bind(namespace) : null
      var language = (typeof navigator !== 'undefined' && navigator.language) || 'en'
      var fallback = /^zh/i.test(language) ? FALLBACK.zh : FALLBACK.en
      return function text(key) {
        if (t) {
          var value = t(key)
          if (typeof value === 'string' && value && value !== key) return value
        }
        return fallback[key] || key
      }
    }

    /* ---- panel-local transcript ---- */

    var EXPORT_LABELS = {
      zh: { title: '快捷问答记录', exported: '导出时间', question: '问', answer: '答', number: '序号', time: '时间', count: '条' },
      en: { title: 'Quick ask transcript', exported: 'Exported', question: 'Q', answer: 'A', number: '#', time: 'Time', count: 'items' },
    }

    var FORMATS = ['md', 'docx', 'txt', 'html', 'csv']
    var FORMAT_NAMES = { md: 'Markdown .md', docx: 'Word .docx', txt: 'Text .txt', html: 'HTML .html', csv: 'CSV .csv' }

    /* ---- export: the browser builds the file from what the panel shows ---- */

    var EXPORT_TYPES = {
      md: 'text/markdown; charset=utf-8',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain; charset=utf-8',
      html: 'text/html; charset=utf-8',
      csv: 'text/csv; charset=utf-8',
    }

    function pad2(value) {
      return (value < 10 ? '0' : '') + value
    }

    function stampText(at, locale) {
      if (!at) return ''
      try {
        return new Date(at).toLocaleString(locale || undefined, { hour12: false })
      } catch (ignored) {
        return new Date(at).toISOString()
      }
    }

    function slugText(at) {
      var date = new Date(at)
      return '' + date.getFullYear() + pad2(date.getMonth() + 1) + pad2(date.getDate()) + '-' + pad2(date.getHours()) + pad2(date.getMinutes())
    }

    /** Each question opens a numbered entry; the answer that follows fills it in. */
    function pairsFromTurns(turns) {
      var out = []
      for (var _i = 0; _i < turns.length; _i++) {
        var turn = turns[_i]
        if (turn.role === 'user') out.push({ n: out.length + 1, at: turn.at || 0, q: turn.text, a: '' })
        else if (out.length) out[out.length - 1].a = out[out.length - 1].a ? out[out.length - 1].a + '\n' + turn.text : turn.text
        else out.push({ n: out.length + 1, at: turn.at || 0, q: '', a: turn.text })
      }
      return out
    }

    function escapeText(value) {
      return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    }

    function escapeAttr(value) {
      return escapeText(value).replace(/"/g, '&quot;')
    }

    function csvCell(value) {
      var value2 = String(value == null ? '' : value)
      return /[",\n\r]/.test(value2) ? '"' + value2.replace(/"/g, '""') + '"' : value2
    }

    function headLine(meta, items) {
      return meta.exportedLabel + '：' + meta.now + ' · ' + items.length + ' ' + meta.countLabel
    }

    function buildMarkdown(meta, items) {
      var lines = ['# ' + meta.title, '', headLine(meta, items), '']
      for (var _i = 0; _i < items.length; _i++) {
        var item = items[_i]
        lines.push('## ' + item.n + (item.at ? '. ' + stampText(item.at, meta.locale) : ''), '')
        lines.push('**' + meta.questionLabel + '：** ' + item.q, '')
        lines.push('**' + meta.answerLabel + '：** ' + item.a, '')
      }
      return lines.join('\n')
    }

    function buildText(meta, items) {
      var lines = [meta.title, headLine(meta, items), '']
      for (var _i = 0; _i < items.length; _i++) {
        var item = items[_i]
        lines.push(item.n + (item.at ? '. ' + stampText(item.at, meta.locale) : ''))
        lines.push(meta.questionLabel + '：' + item.q)
        lines.push(meta.answerLabel + '：' + item.a)
        lines.push('')
      }
      return lines.join('\n')
    }

    function buildCsv(meta, items) {
      var rows = [[meta.numberLabel, meta.timeLabel, meta.questionLabel, meta.answerLabel]]
      for (var _i = 0; _i < items.length; _i++) {
        rows.push([String(items[_i].n), stampText(items[_i].at, meta.locale), items[_i].q, items[_i].a])
      }
      return '\ufeff' + rows.map(function (row) { return row.map(csvCell).join(',') }).join('\r\n') + '\r\n'
    }

    function buildHtml(meta, items) {
      var blocks = items
        .map(function (item) {
          return (
            '<section class="item"><h2>' +
            item.n +
            (item.at ? '. ' + escapeText(stampText(item.at, meta.locale)) : '') +
            '</h2><p class="q"><b>' +
            escapeText(meta.questionLabel) +
            '：</b>' +
            escapeText(item.q) +
            '</p><p class="a"><b>' +
            escapeText(meta.answerLabel) +
            '：</b>' +
            escapeText(item.a) +
            '</p></section>'
          )
        })
        .join('\n')
      return (
        '<!doctype html>\n<html lang="' +
        escapeAttr(meta.lang || 'zh-CN') +
        '">\n<head>\n<meta charset="utf-8">\n<title>' +
        escapeText(meta.title) +
        '</title>\n<style>\n' +
        'body{max-width:820px;margin:32px auto;padding:0 16px;font:15px/1.7 system-ui,"Segoe UI",sans-serif;color:#1c1f24}\n' +
        'h1{font-size:22px;margin:0 0 4px}\n.meta{color:#6b7280;font-size:13px;margin:0 0 20px}\n' +
        '.item{border:1px solid #e3e6ea;border-radius:10px;padding:12px 14px;margin:0 0 12px}\n' +
        '.item h2{font-size:13px;color:#6b7280;font-weight:600;margin:0 0 8px}\n' +
        '.q,.a{margin:0 0 8px;white-space:pre-wrap;word-break:break-word}\n.a{margin-bottom:0}\n' +
        '</style>\n</head>\n<body>\n<h1>' +
        escapeText(meta.title) +
        '</h1>\n<p class="meta">' +
        escapeText(headLine(meta, items)) +
        '</p>\n' +
        blocks +
        '\n</body>\n</html>\n'
      )
    }

    var CRC_TABLE = (function () {
      var table = new Uint32Array(256)
      for (var i = 0; i < 256; i++) {
        var c = i
        for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
        table[i] = c >>> 0
      }
      return table
    })()

    function crc32(bytes) {
      var c = 0xffffffff
      for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
      return (c ^ 0xffffffff) >>> 0
    }

    /**
     * A dependency-free ZIP of stored (uncompressed) entries. Word, WPS and
     * LibreOffice read an uncompressed OOXML package, so the plugin ships no
     * converter and no runtime dependency.
     */
    function zipStore(files) {
      var encoder = new TextEncoder()
      var date = new Date()
      var dosTime = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff
      var dosDate = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff
      var chunks = []
      var central = []
      var offset = 0

      for (var _i = 0; _i < files.length; _i++) {
        var file = files[_i]
        var name = encoder.encode(file.name)
        var data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data
        var crc = crc32(data)
        var header = new Uint8Array(30 + name.length)
        var view = new DataView(header.buffer)
        view.setUint32(0, 0x04034b50, true)
        view.setUint16(4, 20, true)
        view.setUint16(6, 0x0800, true)
        view.setUint16(8, 0, true)
        view.setUint16(10, dosTime, true)
        view.setUint16(12, dosDate, true)
        view.setUint32(14, crc, true)
        view.setUint32(18, data.length, true)
        view.setUint32(22, data.length, true)
        view.setUint16(26, name.length, true)
        view.setUint16(28, 0, true)
        header.set(name, 30)
        chunks.push(header, data)

        var entry = new Uint8Array(46 + name.length)
        var centralView = new DataView(entry.buffer)
        centralView.setUint32(0, 0x02014b50, true)
        centralView.setUint16(4, 20, true)
        centralView.setUint16(6, 20, true)
        centralView.setUint16(8, 0x0800, true)
        centralView.setUint16(10, 0, true)
        centralView.setUint16(12, dosTime, true)
        centralView.setUint16(14, dosDate, true)
        centralView.setUint32(16, crc, true)
        centralView.setUint32(20, data.length, true)
        centralView.setUint32(24, data.length, true)
        centralView.setUint16(28, name.length, true)
        centralView.setUint16(30, 0, true)
        centralView.setUint16(32, 0, true)
        centralView.setUint16(34, 0, true)
        centralView.setUint16(36, 0, true)
        centralView.setUint32(38, 0, true)
        centralView.setUint32(42, offset, true)
        entry.set(name, 46)
        central.push(entry)
        offset += header.length + data.length
      }

      var centralSize = central.reduce(function (sum, entry2) { return sum + entry2.length }, 0)
      var end = new Uint8Array(22)
      var endView = new DataView(end.buffer)
      endView.setUint32(0, 0x06054b50, true)
      endView.setUint16(8, files.length, true)
      endView.setUint16(10, files.length, true)
      endView.setUint32(12, centralSize, true)
      endView.setUint32(16, offset, true)

      var all = chunks.concat(central, [end])
      var total = all.reduce(function (sum, chunk) { return sum + chunk.length }, 0)
      var out = new Uint8Array(total)
      var at = 0
      for (var _j = 0; _j < all.length; _j++) {
        out.set(all[_j], at)
        at += all[_j].length
      }
      return out
    }

    function docxRun(value, bold, size) {
      var properties = bold || size ? '<w:rPr>' + (bold ? '<w:b/>' : '') + (size ? '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' : '') + '</w:rPr>' : ''
      var lines = String(value == null ? '' : value).split('\n')
      var xml = ''
      for (var i = 0; i < lines.length; i++) {
        if (i) xml += '<w:br/>'
        xml += '<w:t xml:space="preserve">' + escapeText(lines[i]) + '</w:t>'
      }
      return '<w:r>' + properties + xml + '</w:r>'
    }

    function docxParagraph(runs, spacing) {
      return '<w:p><w:pPr><w:spacing w:after="' + (spacing || 160) + '"/></w:pPr>' + runs.join('') + '</w:p>'
    }

    function buildDocx(meta, items) {
      var paragraphs = []
      paragraphs.push(docxParagraph([docxRun(meta.title, true, 36)]))
      paragraphs.push(docxParagraph([docxRun(headLine(meta, items), false, 20)], 240))
      for (var _i = 0; _i < items.length; _i++) {
        var item = items[_i]
        paragraphs.push(docxParagraph([docxRun(item.n + (item.at ? '. ' + stampText(item.at, meta.locale) : ''), true, 24)], 80))
        paragraphs.push(docxParagraph([docxRun(meta.questionLabel + '：', true), docxRun(item.q)], 80))
        paragraphs.push(docxParagraph([docxRun(meta.answerLabel + '：', true), docxRun(item.a)], 240))
      }
      var document =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        paragraphs.join('') +
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>' +
        '</w:body></w:document>'
      return zipStore([
        {
          name: '[Content_Types].xml',
          data:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
            '<Default Extension="xml" ContentType="application/xml"/>' +
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
            '</Types>',
        },
        {
          name: '_rels/.rels',
          data:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
            '</Relationships>',
        },
        { name: 'word/document.xml', data: document },
      ])
    }

    function buildExport(kind, meta, items) {
      if (kind === 'md') return buildMarkdown(meta, items)
      if (kind === 'txt') return buildText(meta, items)
      if (kind === 'csv') return buildCsv(meta, items)
      if (kind === 'html') return buildHtml(meta, items)
      return buildDocx(meta, items)
    }

    var ICONS = {
      refresh: 'M13.2 8a5.2 5.2 0 1 1-1.55-3.72M13.2 2.6v2.7h-2.7',
      trash: 'M2.9 4.7h10.2M6.4 4.7V3h3.2v1.7M4.5 4.7l.58 7.8a1 1 0 0 0 1 .9h3.84a1 1 0 0 0 1-.9l.58-7.8',
      download: 'M8 2.5v7.1M8 9.6l2.85-2.85M8 9.6 5.15 6.75M3 12.9h10',
      ask: 'M4.6 2.6h6.8A2.1 2.1 0 0 1 13.5 4.7v4.2a2.1 2.1 0 0 1-2.1 2.1H7.3l-3.4 2.3a.7.7 0 0 1-1.1-.6v-1.7A2.1 2.1 0 0 1 2.7 10.1V4.7a2.1 2.1 0 0 1 1.9-2.1Z',
    }

    function glyph(name) {
      return h(
        'svg',
        {
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          focusable: false,
        },
        h('path', { d: ICONS[name] })
      )
    }

    /* Minimal Markdown: text in, React elements out. No raw HTML is ever built. */

    function inlineNodes(source, keyBase) {
      var nodes = []
      var pattern = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\n]+\*)/g
      var last = 0
      var index = 0
      var match
      while ((match = pattern.exec(source)) !== null) {
        if (match.index > last) nodes.push(source.slice(last, match.index))
        var token = match[0]
        if (token.charAt(0) === '`') nodes.push(h('code', { key: keyBase + '-' + index }, token.slice(1, -1)))
        else if (token.indexOf('**') === 0) nodes.push(h('strong', { key: keyBase + '-' + index }, token.slice(2, -2)))
        else nodes.push(h('em', { key: keyBase + '-' + index }, token.slice(1, -1)))
        last = match.index + token.length
        index++
      }
      if (last < source.length) nodes.push(source.slice(last))
      return nodes
    }

    function renderRich(value) {
      var lines = String(value || '').split('\n')
      var out = []
      var paragraph = []
      var list = null
      var code = null

      function flushParagraph() {
        if (!paragraph.length) return
        var key = 'p' + out.length
        out.push(h('div', { key: key, className: 'qa-p' }, inlineNodes(paragraph.join(' '), key)))
        paragraph = []
      }

      function flushList() {
        if (!list) return
        out.push(h(list.tag, { key: 'l' + out.length, className: 'qa-list' }, list.items))
        list = null
      }

      function flushCode() {
        if (!code) return
        out.push(h('pre', { key: 'c' + out.length, className: 'qa-pre' }, code.join('\n')))
        code = null
      }

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i]
        if (/^\s*```/.test(line)) {
          if (code) flushCode()
          else {
            flushParagraph()
            flushList()
            code = []
          }
          continue
        }
        if (code) {
          code.push(line)
          continue
        }
        var ordered = /^\s*\d+[.)]\s+/.test(line)
        var bullet = /^\s*[-*+]\s+/.test(line)
        if (ordered || bullet) {
          flushParagraph()
          var tag = ordered ? 'ol' : 'ul'
          if (!list || list.tag !== tag) {
            flushList()
            list = { tag: tag, items: [] }
          }
          list.items.push(h('li', { key: 'li' + i }, inlineNodes(line.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ''), 'li' + i)))
          continue
        }
        var heading = /^#{1,4}\s+(.*)$/.exec(line)
        if (heading) {
          flushParagraph()
          flushList()
          out.push(h('div', { key: 'h' + i, className: 'qa-h' }, inlineNodes(heading[1], 'h' + i)))
          continue
        }
        var quote = /^\s*>\s?(.*)$/.exec(line)
        if (quote) {
          flushParagraph()
          flushList()
          out.push(h('div', { key: 'q' + i, className: 'qa-quote' }, inlineNodes(quote[1], 'q' + i)))
          continue
        }
        if (/^\s*(?:-{3,}|\*{3,})\s*$/.test(line)) {
          flushParagraph()
          flushList()
          out.push(h('div', { key: 'r' + i, className: 'qa-hr' }))
          continue
        }
        if (!line.trim()) {
          flushParagraph()
          flushList()
          continue
        }
        paragraph.push(line)
      }
      flushParagraph()
      flushList()
      flushCode()
      return out
    }

    function loadState() {
      try {
        var raw = localStorage.getItem(STORE)
        if (!raw) return null
        var parsed = JSON.parse(raw)
        if (!parsed || typeof parsed.thread !== 'string' || !Array.isArray(parsed.turns)) return null
        return { thread: parsed.thread, turns: parsed.turns, route: parsed.route || null }
      } catch (error) {
        return null
      }
    }

    function saveState(state) {
      try {
        localStorage.setItem(STORE, JSON.stringify(state))
      } catch (error) {
        /* A quota or private-mode failure only costs the transcript. */
      }
    }

    function freshState() {
      return { thread: 'thread-' + Date.now().toString(36), turns: [], route: null }
    }

    function pickRoute(data) {
      if (!data || !Array.isArray(data.providers)) return null
      var d = data.default
      if (d && d.provider && d.model) return { provider: d.provider, model: d.model }
      var _a = data.providers
      for (var _i = 0; _i < _a.length; _i++) {
        var first = _a[_i].models && _a[_i].models[0]
        if (first) return { provider: _a[_i].id, model: first.id }
      }
      return null
    }

    function inList(data, route) {
      if (!route || !data || !Array.isArray(data.providers)) return false
      var _a = data.providers
      for (var _i = 0; _i < _a.length; _i++) {
        var provider = _a[_i]
        if (provider.id !== route.provider) continue
        var _b = provider.models || []
        for (var _j = 0; _j < _b.length; _j++) {
          if (_b[_j].id === route.model) return true
        }
      }
      return false
    }

    function routeValue(route) {
      return route ? route.provider + '|' + route.model : ''
    }

    /* ---- the panel body ---- */

    function buildBody(ctx, text) {
      return function Body() {
        var seeded = React.useRef(null)
        if (!seeded.current) seeded.current = loadState() || freshState()

        var pair = React.useState(seeded.current)
        var state = pair[0]
        var setState = pair[1]

        var mp = React.useState(null)
        var models = mp[0]
        var setModels = mp[1]

        var dp = React.useState('')
        var draft = dp[0]
        var setDraft = dp[1]

        var lp = React.useState('')
        var live = lp[0]
        var setLive = lp[1]

        var bp = React.useState(false)
        var busy = bp[0]
        var setBusy = bp[1]

        var ep = React.useState('')
        var error = ep[0]
        var setError = ep[1]

        var ap = React.useState(null)
        var account = ap[0]
        var setAccount = ap[1]

        var rp = React.useState(false)
        var reloading = rp[0]
        var setReloading = rp[1]

        var fp = React.useState('md')
        var format = fp[0]
        var setFormat = fp[1]

        var aliveRef = React.useRef(true)
        var anchorRef = React.useRef(null)

        var stateRef = React.useRef(state)
        var busyRef = React.useRef(false)
        var abortRef = React.useRef(null)
        var logRef = React.useRef(null)
        stateRef.current = state

        function update(patch) {
          var next = Object.assign({}, stateRef.current, patch)
          stateRef.current = next
          saveState(next)
          setState(next)
          return next
        }

        function commit(value) {
          var question = String(value || '').trim()
          if (!question || busyRef.current) return
          var route = stateRef.current.route
          if (!route) {
            setError(text('noModels'))
            return
          }
          var answer = ''
          busyRef.current = true
          setBusy(true)
          setDraft('')
          setError('')
          setLive('')
          update({ turns: stateRef.current.turns.concat([{ role: 'user', text: question, at: Date.now() }]) })

          var controller = new AbortController()
          abortRef.current = controller
          var url =
            BASE + '/ask?q=' + encodeURIComponent(question) +
            '&provider=' + encodeURIComponent(route.provider) +
            '&model=' + encodeURIComponent(route.model) +
            '&thread=' + encodeURIComponent(stateRef.current.thread)

          var finish = function () {
            busyRef.current = false
            setBusy(false)
            abortRef.current = null
            setLive('')
            if (answer) update({ turns: stateRef.current.turns.concat([{ role: 'assistant', text: answer, at: Date.now() }]) })
          }

          fetch(url, { credentials: 'same-origin', signal: controller.signal })
            .then(function (response) {
              if (!response.ok || !response.body) {
                return response.text().then(function (body) {
                  throw new Error(body || 'HTTP ' + response.status)
                })
              }
              var reader = response.body.getReader()
              var decoder = new TextDecoder()
              var buffer = ''
              var step = function () {
                return reader.read().then(function (frame) {
                  if (frame.done) return
                  buffer += decoder.decode(frame.value, { stream: true })
                  var frames = buffer.split('\n\n')
                  buffer = frames.pop() || ''
                  var _a = frames
                  for (var _i = 0; _i < _a.length; _i++) {
                    var line = _a[_i].split('\n').filter(function (row) {
                      return row.indexOf('data:') === 0
                    })[0]
                    if (!line) continue
                    var payload = null
                    try {
                      payload = JSON.parse(line.slice(5).trim())
                    } catch (ignored) {
                      continue
                    }
                    if (payload.t) {
                      answer += payload.t
                      setLive(answer)
                    }
                    if (payload.error) setError(String(payload.error))
                  }
                  return step()
                })
              }
              return step()
            })
            .catch(function (failure) {
              if (controller.signal.aborted) return
              setError(text('failed') + ': ' + (failure && failure.message ? failure.message : String(failure)))
            })
            .then(finish)
        }

        function loadModels() {
          setReloading(true)
          fetch(BASE + '/models', { credentials: 'same-origin' })
            .then(function (response) {
              if (!response.ok) throw new Error('HTTP ' + response.status)
              return response.json()
            })
            .then(function (data) {
              if (!aliveRef.current) return
              setModels(data)
              setAccount(data.account || null)
              if (!inList(data, stateRef.current.route)) update({ route: pickRoute(data) })
            })
            .catch(function (failure) {
              if (!aliveRef.current) return
              setModels({ providers: [], default: null })
              setError(text('noModels') + ' (' + (failure && failure.message ? failure.message : String(failure)) + ')')
            })
            .then(function () {
              if (aliveRef.current) setReloading(false)
            })
        }

        React.useEffect(function () {
          aliveRef.current = true
          loadModels()
          return function () {
            aliveRef.current = false
          }
        }, [])

        React.useEffect(function () {
          return subscribe(commit)
        }, [])

        React.useEffect(function () {
          var node = logRef.current
          if (node) node.scrollTop = node.scrollHeight
        }, [state.turns.length, live, error])

        React.useEffect(function () {
          return function () {
            if (abortRef.current) abortRef.current.abort()
          }
        }, [])

        var labels = EXPORT_LABELS[/^zh/i.test((typeof navigator !== 'undefined' && navigator.language) || 'en') ? 'zh' : 'en']
        var language = (typeof navigator !== 'undefined' && navigator.language) || 'en'
        // The file is assembled here, from exactly what the panel shows: a Host
        // restart or a plugin reload must never decide what the user can save.
        function saveFile(kind) {
          var entries = pairsFromTurns(stateRef.current.turns)
          if (!entries.length) {
            setError(text('nothingToSave'))
            return
          }
          var now = Date.now()
          var meta = {
            title: labels.title,
            exportedLabel: labels.exported,
            questionLabel: labels.question,
            answerLabel: labels.answer,
            numberLabel: labels.number,
            timeLabel: labels.time,
            countLabel: labels.count,
            locale: language,
            lang: String(language).toLowerCase(),
            now: stampText(now, language),
          }
          var built = buildExport(kind, meta, entries)
          var url = URL.createObjectURL(new Blob([built], { type: EXPORT_TYPES[kind] }))
          var anchor = anchorRef.current
          if (!anchor) {
            URL.revokeObjectURL(url)
            return
          }
          anchor.href = url
          anchor.download = 'quick-ask-' + slugText(now) + '.' + kind
          anchor.click()
          var release = function () {
            URL.revokeObjectURL(url)
          }
          if (ctx.timer && ctx.timer.timeout) ctx.timer.timeout(release, 8000)
          else setTimeout(release, 8000)
        }

        var formatCells = []
        for (var _f = 0; _f < FORMATS.length; _f++) {
          formatCells.push(h('option', { key: FORMATS[_f], value: FORMATS[_f] }, FORMAT_NAMES[FORMATS[_f]]))
        }

        var groups = []
        var _p = (models && models.providers) || []
        for (var _i = 0; _i < _p.length; _i++) {
          var provider = _p[_i]
          var _m = provider.models || []
          var cells = []
          for (var _j = 0; _j < _m.length; _j++) {
            var value = provider.id + '|' + _m[_j].id
            cells.push(h('option', { key: value, value: value }, _m[_j].name))
          }
          if (!cells.length) cells.push(h('option', { key: provider.id + '|-', value: '', disabled: true }, text('noModel')))
          groups.push(h('optgroup', { key: provider.id, label: provider.name }, cells))
        }

        var _t = state.turns
        var items = []
        for (var _k = 0; _k < _t.length; _k++) {
          if (_t[_k].role !== 'user') {
            continue
          }
          var following = _t[_k + 1]
          var answerText = following && following.role === 'assistant' ? following.text : ''
          items.push(
            h(
              'div',
              { key: _k, className: 'qa-item' },
              _t[_k].at ? h('div', { className: 'qa-time' }, new Date(_t[_k].at).toLocaleTimeString()) : null,
              h('div', { className: 'qa-q' }, h('div', { className: 'qa-text' }, _t[_k].text)),
              answerText
                ? h(
                    'div',
                    { className: 'qa-a' },
                    h('div', { className: 'qa-text' }, renderRich(answerText))
                  )
                : null
            )
          )
          if (answerText) _k++
        }
        if (live) {
          items.push(
            h(
              'div',
              { key: 'live', className: 'qa-item' },
              h('div', { className: 'qa-a' }, h('div', { className: 'qa-text' }, renderRich(live)), h('span', { className: 'qa-caret' }))
            )
          )
        }
        if (busy && !live) {
          items.push(
            h(
              'div',
              { key: 'wait', className: 'qa-item' },
              h('div', { className: 'qa-typing', role: 'status', 'aria-label': text('thinking') }, h('i', null), h('i', null), h('i', null))
            )
          )
        }
        if (error) items.push(h('div', { key: 'err', className: 'qa-err' }, h('span', null, error)))

        return h(
          'div',
          { className: 'qa' },
          h('style', null, CSS),
          h('a', { ref: anchorRef, className: 'qa-dl', tabIndex: -1, 'aria-hidden': true }),
          h(
            'div',
            { className: 'qa-bar' },
            h('span', { className: 'qa-label' }, text('model')),
            h(
              'div',
              { className: 'qa-chip' },
              h(
                'select',
                {
                  className: 'qa-select',
                  value: routeValue(state.route),
                  disabled: busy,
                  'aria-label': text('title'),
                  title: text('title'),
                  onChange: function (event) {
                    var parts = String(event.target.value).split('|')
                    update({ route: { provider: parts[0], model: parts.slice(1).join('|') } })
                  },
                },
                groups.length ? groups : h('option', { value: '' }, text('noModels'))
              )
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'qa-icon',
                disabled: reloading,
                'aria-label': text('refresh'),
                title: text('refresh'),
                onClick: function () {
                  loadModels()
                },
              },
              glyph('refresh')
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'qa-icon',
                disabled: busy || !_t.length,
                'aria-label': text('clear'),
                title: text('clear'),
                onClick: function () {
                  fetch(BASE + '/reset?thread=' + encodeURIComponent(stateRef.current.thread), { credentials: 'same-origin' }).catch(function () {})
                  update({ turns: [] })
                  setError('')
                  setLive('')
                },
              },
              glyph('trash')
            )
          ),
          account && account.status === 'signed-out'
            ? h(
                'div',
                { className: 'qa-hint' },
                h('span', null, text('signedOut')),
                account.usageUrl
                  ? h('a', { className: 'qa-link', href: account.usageUrl, target: '_blank', rel: 'noreferrer' }, text('usage'))
                  : null
              )
            : null,
          state.turns.length
            ? h(
                'div',
                { className: 'qa-export' },
                h('span', { className: 'qa-label' }, text('saveAs')),
                h(
                  'div',
                  { className: 'qa-chip qa-chip-fit' },
                  h(
                    'select',
                    {
                      className: 'qa-select qa-mini',
                      value: format,
                      disabled: busy,
                      'aria-label': text('saveAs'),
                      onChange: function (event) {
                        setFormat(event.target.value)
                      },
                    },
                    formatCells
                  )
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'qa-icon',
                    disabled: busy,
                    'aria-label': text('save'),
                    title: text('save'),
                    onClick: function () {
                      saveFile(format)
                    },
                  },
                  glyph('download')
                )
              )
            : null,
          h(
            'div',
            { className: 'qa-log', ref: logRef },
            items.length
              ? items
              : h('div', { className: 'qa-empty' }, glyph('ask'), h('span', null, text('empty')))
          ),
          h(
            'div',
            { className: 'qa-card' },
            h('textarea', {
              className: 'qa-input',
              value: draft,
              rows: 2,
              placeholder: text('placeholder'),
              onChange: function (event) {
                setDraft(event.target.value)
              },
              onKeyDown: function (event) {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  commit(draft)
                }
              },
            }),
            h(
              'div',
              { className: 'qa-row' },
              h('span', { className: 'qa-note' }, text('note')),
              busy
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'qa-stop',
                      onClick: function () {
                        if (abortRef.current) abortRef.current.abort()
                      },
                    },
                    text('stop')
                  )
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'qa-send',
                      disabled: !draft.trim(),
                      onClick: function () {
                        commit(draft)
                      },
                    },
                    text('ask')
                  )
            )
          )
        )
      }
    }

    /* ---- the selection-pill entry ---- */

    function buildAction(ctx, text) {
      return function Action(props) {
        return h(
          'button',
          {
            type: 'button',
            className: 'qa-sel',
            onClick: function () {
              var value = props && props.readText ? props.readText() : null
              if (!value) return
              publish(value)
              var sidebar = ctx && ctx.get ? ctx.get('sidebarRight') : null
              if (sidebar && sidebar.openTab) {
                try {
                  sidebar.openTab(KIND)
                } catch (error) {
                  console.error(error)
                }
              }
              // Whatever the tab controller did, make sure the column itself is
              // open, so the question never lands in a panel nobody can see.
              var layout = ctx && ctx.get ? ctx.get('layout') : null
              if (layout && layout.openRightbar) {
                try {
                  layout.openRightbar(true, false)
                } catch (error) {
                  console.error(error)
                }
              }
              if (props) {
                if (props.clearSelection) props.clearSelection()
                if (props.dismiss) props.dismiss()
              }
            },
          },
          text('explain')
        )
      }
    }

    return {
      inject: ['slots'],
      apply: function (ctx) {
        var text = makeText(ctx, 'quickAsk')

        ctx.effect(function () {
          var tabs = ctx.get && ctx.get('sidebarRightTabs')
          if (!tabs || !tabs.register) {
            console.error('quick-ask: the right Sidebar tab registry is unavailable, so the panel is not mounted')
            return function () {}
          }
          var definition = {
            id: PACKAGE,
            kind: KIND,
            title: function () {
              return text('title')
            },
            keepMounted: true,
            guide: [{ id: 'ask', kind: KIND, title: text('title'), description: text('empty') }],
          }
          // The registry rejects a repeated `id`, so the disposer must leave with
          // this effect: without it a hot reload would fail the whole plugin.
          var offType = null
          try {
            offType = tabs.register(definition)
          } catch (error) {
            console.error(error)
            offType = null
          }
          var off = ctx.slots.inject('sidebar.right.pane.tab', function () {
            return ctx.slots.register({ name: 'sidebar.right.pane.tab', key: definition.id }, buildBody(ctx, text))
          })
          return function () {
            off()
            if (offType) offType()
          }
        }, 'quick-ask sidebar tab')

        ctx.effect(function () {
          var off = ctx.slots.inject('conversation.chat.selection-actions', function () {
            return ctx.slots.register(
              {
                name: 'conversation.chat.selection-actions',
                id: 'quick-ask.explain',
                order: 5,
                label: function () {
                  return text('explain')
                },
              },
              buildAction(ctx, text)
            )
          })
          return function () {
            off()
          }
        }, 'quick-ask selection action')
      },
    }
  },
})
