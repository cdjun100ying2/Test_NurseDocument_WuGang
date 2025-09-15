// ========== 提交并打开打印 ==========
/**
 * 提交前端模版控件并打开打印功能（jQuery/ES5 兼容版）
 */
function doUniversalPrint() {
    var param = buildPrintPayload();
    console.log('前端解析到的html结构：', param);
    // return;

    // 与现有调用保持一致（判断模板是否初始化 → 打开打印页）：
    $ajax.request({
        host: $ajax.DOC_HOST,
        type: 'post',
        url: '/api/FormTemplate/FormPrintInitByRuiLang', // 后端入口兼容升级
        data: param,
        callback: function (ret) {
            if (ret.Status == 1) {
                var begin = $('#beginTime').val();
                var end = $('#endTime').val();
                var orgCode = $main.OrgIdOrgId().OrgCode;
                var patientCode = sessionStorage.getItem('PatientCode');
                var url = $ajax.UserDefinedPrintDataUrl + '/printForm/FormTemplatePrint.html?orgid=' + orgCode +
                          '&code=' + param.Code + '&begin=' + begin + '&end=' + end + '&patientcode=' + patientCode;
                if (location.href.indexOf('&') != -1) {
                    url = url + '&frequency=' + (typeof my_frequency !== 'undefined' ? my_frequency : 0);
                }
                window.open(url, '_blank');
            }
        }
    });
}

// ========== 统一入口：根据页面实际存在的结构自动识别 ==========
/**
 * 构建打印所需的参数（jQuery/ES5 兼容版）
 * @returns {Object}
 */
function buildPrintPayload() {
    // debugger;
    var code = getCodeFromUrl(); // 获取自定义表单的 code
    var formName = $.trim($('.FormTitle').text() || '') || document.title;

    var $wrapStd = $('.tableWrap').first();              // 标准表格所在容器
    var $wrapForm = $('.tableForm').length ? $('.tableForm').closest('div') : $('#VerticalTable').closest('div');

    var hasComplexTable = $('.tableWrap').length > 0;    // 表格类（表格+表头模板）
    var hasVerticalForm = $('.tableForm').length > 0;    // 表单类（控件绝对定位）

    var model = null;
    if (hasComplexTable) {
        // 解析通用表格布局（支持无限层级表头）
        model = parseTableUniversal($wrapStd);
    } else if (hasVerticalForm) {
        // 解析表单式（竖版表单）→ 自由布局
        model = parseForm($(document.body));
    }

    return {
        Code: code,
        FormName: formName,
        Scene: model ? model.Scene : null,
        PrintPage: model ? model.PrintPage : null,
        ColumnInfos: model && model.ColumnInfos ? model.ColumnInfos : null,
        FreeLayout: model && model.FreeLayout ? model.FreeLayout : null
    };
}

// ===================== 通用表格解析（支持无限层级表头） =====================
/**
 * 解析通用表格布局（支持无限层级表头）
 * @param {jQuery} $wrap 包含 id 为 DTable 的父级容器
 * @returns {Object}
 */
function parseTableUniversal($wrap) {
    var table = $wrap.find('#DTable')[0];
    var thead = $wrap.find('#DTable thead')[0];
    var $leafTds = $wrap.find('#DTtemplate .template td');

    var tableBox = table ? table.getBoundingClientRect() : { width: 0 };
    var pageWidthPx = parseFloat(tableBox.width) || 0;

    // step1: 解析叶子列顺序（根据模板行）
    var leaves = [];
    $leafTds.each(function (i, td) {
        var $td = $(td);
        if (isSkipCell($td) || i < 2) return; // 跳过不参与打印的列 & 模板前两列

        var $ipt = $td.find('input,select,textarea').first();
        var title = '';
        var orgdescAttr = '';
        var placeholderAttr = '';

        if ($ipt.length) {
            title = $ipt.attr('title') || $ipt.attr('orgdesc') || $ipt.attr('placeholder') || '';
            orgdescAttr = $ipt.attr('orgdesc');
            placeholderAttr = $ipt.attr('placeholder');
        } else {
            title = $td.attr('orgdesc') || '';
            orgdescAttr = $td.attr('orgdesc');
        }

        title = $.trim(title || '');
        var orgDesc = $.trim((orgdescAttr || title || ''));

        var wpx = 0;
        if ($ipt.length) {
            var styleStr1 = $ipt.attr('style') || '';
            var m1 = styleStr1.match(/width\s*:\s*([\d.]+)px/i);
            if (m1 && m1[1]) {
                wpx = parseFloat(m1[1]);
            } else if ($ipt[0] && $ipt[0].getBoundingClientRect) {
                wpx = $ipt[0].getBoundingClientRect().width;
            }
        } else {
            var styleStr2 = $td.attr('style') || '';
            var m2 = styleStr2.match(/width\s*:\s*([\d.]+)px/i);
            if (m2 && m2[1]) {
                wpx = parseFloat(m2[1]);
            } else if (td.getBoundingClientRect) {
                wpx = td.getBoundingClientRect().width;
            }
        }

        var align = ($ipt.attr('orgalign') || $td.attr('align') || 'center');
        align = (align + '').toLowerCase();

        leaves.push({
            ShowText: orgDesc,
            BindField: title,
            WidthCm: px2cm(wpx),
            Align: align,
            Skip: false,
            Children: null
        });
    });

    // debugger;
    // step2: 构造表头网格（处理rowspan/colspan）
    var rows = $(thead).find('tr');
    var grid = [];

    rows.each(function (rIdx, tr) {
        grid[rIdx] = grid[rIdx] || [];
        var ci = 0;
        var $children = $(tr).children();
        if (rIdx === 0) {
            $children = $children.slice(2); // 首行跳过前两列
        }
        $children.each(function (i, td) {
            while (grid[rIdx][ci]) {
                ci++;
            }
            var rs = parseInt($(td).attr('rowspan'), 10);
            var cs = parseInt($(td).attr('colspan'), 10);
            rs = isNaN(rs) ? 1 : rs;
            cs = isNaN(cs) ? 1 : cs;

            var rr, cc;
            for (rr = 0; rr < rs; rr++) {
                for (cc = 0; cc < cs; cc++) {
                    var r2 = rIdx + rr;
                    var c2 = ci + cc;
                    if (!isSkipCell($(td))) {
                        grid[r2] = grid[r2] || [];
                        if (rr > 0) {
                            // 跨行：补充占位
                            var placeholder_td1 = $(td).clone()[0];
                            $(placeholder_td1).attr('rowspan', 1);
                            grid[r2][c2] = placeholder_td1;
                        } else if (cc > 0) {
                            // 跨列：补充占位
                            var placeholder_td2 = $(td).clone()[0];
                            $(placeholder_td2).attr('Placeholder', true); // 标记占位
                            grid[r2][c2] = placeholder_td2;
                        } else {
                            grid[r2][c2] = td;
                        }
                    }
                }
            }
            ci += cs;
        });
    });

    // debugger;
    // step3: 构建无限层级树
    function buildTree(r, c, maxR) {
        var row = grid[r] || [];
        var td = row[c];
        if (!td || $(td).attr('Placeholder')) return null;
        var rs = parseInt($(td).attr('rowspan'), 10); rs = isNaN(rs) ? 1 : rs;
        var cs = parseInt($(td).attr('colspan'), 10); cs = isNaN(cs) ? 1 : cs;
        var txt = $.trim($(td).text() || '');
        var node = { ShowText: txt, BindField: '', WidthCm: 0, Align: 'center', Skip: false, Children: [] };

        if (r + rs - 1 === maxR) {
            // 叶子层：匹配 leaves 顺序
            var leaf = leaves.shift();
            if (leaf) {
                node.BindField = leaf.BindField;
                node.WidthCm = leaf.WidthCm;
                node.Align = leaf.Align;
                node.Children = null;
            }
        } else {
            var cc;
            for (cc = 0; cc < cs; cc++) {
                var child = buildTree(r + rs, c + cc, maxR);
                if (child) {
                    node.Children.push(child);
                    node.WidthCm += child.WidthCm;
                }
            }
        }
        return node;
    }

    // debugger;
    var maxR = grid.length - 1;
    if (grid.length > 0 && grid[grid.length - 1] && grid[grid.length - 1].length < 1) {
        maxR = grid.length - 2;
    }

    var columnTitle = [];
    var col = 0;
    var topRowLen = (grid[0] || []).length;
    while (col < topRowLen) {
        var node = buildTree(0, col, maxR);
        if (node) columnTitle.push(node);
        col++;
    }

    return { Scene: 'Table', PrintPage: { WidthCm: px2cm(pageWidthPx) }, ColumnInfos: columnTitle };
}

// ========== 解析：表单式（竖版表单） → 自由布局 ==========
/**
 * 解析：表单式（竖版表单） → 自由布局（jQuery/ES5 兼容版）
 * @param {jQuery} $wrap 包含 class 为 tableForm 的容器
 * @returns {Object}
 */
function parseForm($wrap) {
    var table = $wrap.find('.tableForm')[0];
    var pageBox = table && table.getBoundingClientRect ? table.getBoundingClientRect() : { width: 0, height: 0 };

    // 候选节点：所有显式标注 bestlay_type 的元素 + 常见输入元素 + radios/checkbox 容器
    var selector = [
        '[bestlay_type]',
        'span[leipiplugins="radios"]',
        'span[leipiplugins="checkboxs"]'
    ].join(',');

    // 遍历每个控件，提取“静态文本 Label + 输入控件 Field”的位置与尺寸
    var controls = [];
    $(table).find(selector).each(function (idx, el) {
        var ctrl = parseOneControl(el, table);
        if (ctrl) {
            controls.push(ctrl);
        }
    });

    return {
        Scene: 'Form',
        PrintPage: { WidthCm: px2cm(pageBox.width || 0), HeightCm: px2cm(pageBox.height || 0) },
        FreeLayout: { Controls: controls }
    };
}

/**
 * 解析绑定字段 【读取需要绑定字段的“字段名”】
 *  - 对 Field：优先取当前标签的 title
 *  - 对 radios/checkbox 容器：取容器的 title
 * @param {Element} el 
 * @returns {String|null}
 */
function resolveBindingField(el) {
  if (!el) return null;
  var $el = $(el);
  if ($el.is('[title]')) return $el.attr('title');
  var $host = $el.closest('[title]');
  return $host.length ? $host.attr('title') : null;
}

/**
 * 读取元素的基础样式（字体/对齐）
 * @param {Element} el 
 * @returns {Object}
 */
function readTextStyle(el) {
  var $el = $(el);
  var fs = parseFloat($el.css('font-size'));
  var fw = $el.css('font-weight');
  var italic = $el.css('font-style');
  // 某些浏览器 text-decoration / text-decoration-line 差异
  var td = $el.css('text-decoration-line') || $el.css('text-decoration') || '';

  return {
    FontSizePx: isNaN(fs) ? 14 : fs,                              // 字体大小，默认14
    Bold: (fw === 'bold') || (parseInt(fw, 10) >= 600),           // 是否加粗
    Italic: (italic === 'italic'),                                // 是否斜体
    Underline: (td + '').toLowerCase().indexOf('underline') >= 0, // 是否下划线
    Align: $el.css('text-align') || 'left'                        // 水平位置 left/center/right
  };
}

/**
 * 解析单个控件：Label / Field / Group（radios/checkbox）
 * @param {Element} el
 * @param {Element} originEl
 * @returns {Object|null}
 */
function parseOneControl(el, originEl) {
  var $el = $(el);
  if (isSkipCell($el)) return null;

  var bestlayType = $el.attr('bestlay_type');
  var plugin = $el.attr('leipiplugins');

  // 1) radios/checkbox 的容器（span[leipiplugins]）优先识别
  if (plugin === 'radios' || plugin === 'checkboxs') {
    var field1 = resolveBindingField(el);
    if (!field1) return null;

    var items = [];
    $el.find('input[type="radio"],input[type="checkbox"]').each(function (i, inp) {
      var $inp = $(inp);
      var lab = $el.find('label[for="' + (inp.id || '') + '"]').get(0);
      var host = lab || inp;
      var box1 = getRectRelTo(host, originEl);
      // debugger
      items.push({
        Value: $inp.val(),
        Text: lab ? $.trim($(lab).text() || '') : ($inp.val() || ''),
        Checked: !!$inp.prop('checked'),
        LeftCm: box1.LeftCm,
        TopCm: box1.TopCm,
        WidthCm: box1.WidthCm,
        HeightCm: box1.HeightCm
      });
    });

    var boxG = getRectRelTo(el, originEl);
    var styleG = readTextStyle(el);

    return $.extend({
      Type: 'Group',
      Field: field1,
      Items: items
    }, boxG, styleG);
  }

  // 2) Label：纯文本。必须有 bestlay_type="Label"
  if (bestlayType === 'Label') {
    var boxL = getRectRelTo(el, originEl);
    var styleL = readTextStyle(el);
    return $.extend({
      Type: 'Label',
      Text: $.trim($el.text() || '')
    }, boxL, styleL);
  }

  // 3) Field：
  //    - 显式 bestlay_type="Field"
  //    - 或常见可输入元素（input/select/textarea)，且具备 title（作为绑定字段）
  var isNativeField = $el.is('input,select,textarea');
  if (bestlayType === 'Field' || (isNativeField && $el.is('[title]'))) {
    var field2 = resolveBindingField(el);
    if (!field2) return null; // 安全兜底
    var boxF = getRectRelTo(el, originEl);
    var styleF = readTextStyle(el);

    // 若显式 style.width 存在，则严格匹配原文宽度
    var cssWidth = (el && el.style && el.style.width) ? parseFloat(el.style.width) : NaN;
    if (!isNaN(cssWidth)) {
      // 与原逻辑保持一致：仅记录 widthPx，占位注释保留
      boxF.widthPx = cssWidth; // boxF.WidthCm = BestlayUnits.pxToCm(cssWidth, dpi);
    }

    return $.extend({
      Type: 'Field',
      Field: field2,
      Placeholder: $el.attr('placeholder') || ''
    }, boxF, styleF);
  }

  // 4) 其他：不输出
  return null;
}

// ==================== 通用工具 ====================
var PX_PER_INCH = 96;
var CM_PER_INCH = 2.54;
/**
 * 将像素值转换为厘米
 * @param {number} px 
 * @returns {number}
 */
function px2cm(px) {
    var v = (px / PX_PER_INCH) * CM_PER_INCH;
    return parseFloat(v.toFixed(3));
}

/**
 * 获取元素相对于另一个元素的矩形位置和尺寸
 * @param {Element} el 元素
 * @param {Element} rel 另一个元素
 * @returns {Object} 相对元素的矩形位置和尺寸对象，包含 LeftCm, TopCm, WidthCm, HeightCm。
 */
function getRectRelTo(el, rel) {
    if (!el || !rel || !el.getBoundingClientRect || !rel.getBoundingClientRect) {
        return { LeftCm: 0, TopCm: 0, WidthCm: 0, HeightCm: 0 };
    }
    var r1 = el.getBoundingClientRect();
    var r2 = rel.getBoundingClientRect();
    return {
        LeftCm: px2cm(r1.left - r2.left),
        TopCm: px2cm(r1.top - r2.top),
        WidthCm: px2cm(r1.width),
        HeightCm: px2cm(r1.height)
    };
}

/**
 * 提取浏览器中url的自定义表单 code，仅用于单表打印接口的识别。
 * @returns {string} code
 */
function getCodeFromUrl() {
    var href = window.location && window.location.href ? window.location.href : '';
    var parts = href.split('?');
    if (parts.length > 1) {
        return parts[1].split('&')[0];
    }
    return '';
}

/**
 * 判断单元格是否跳过
 * @param {jQuery} $td 当前单元格对象
 * @returns {boolean}
 */
function isSkipCell($td) {
    // 按既有规则过滤不打印的列/控件
    var style = ($td && $td.attr('style') ? $td.attr('style') : '').toLowerCase();
    if (style.indexOf('display: none') >= 0 || style.indexOf('display:none') >= 0 || style.indexOf('visibility: hidden') >= 0) return true;
    // if ($td.is('[removeall]')) return true;
    // if ($td.is('[checktype]')) return true;
    // if ($td.is('[isradio]')) return true;
    return false;
}
