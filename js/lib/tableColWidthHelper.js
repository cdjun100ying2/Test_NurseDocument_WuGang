/**
 * 是否包含 display:none 的表头单元格进列计算：
 * - true：计入（和你当前「索引16」的期望一致）
 * - false：不计入（纯视觉可见列对齐）
 */
var INCLUDE_HIDDEN_HEADER_COLS = true;

/** 构建 thead 矩阵：matrix[r][c] = 该位置覆盖到的 <td>/<th> jQuery 元素 */
function buildHeaderMatrix($table) {
    var matrix = [];
    var $rows = $table.find("thead tr");
    var rowCount = $rows.length;

    $rows.each(function (r) {
        if (!matrix[r]) matrix[r] = [];
        var c = 0;

        // 为当前行寻找可放置的起始列
        $(this).children("td,th").each(function () {
            var $cell = $(this);

            // 可选：是否跳过 display:none 的表头单元格
            if (!INCLUDE_HIDDEN_HEADER_COLS) {
                // 仅当真实不可见时跳过（宽高为0或display:none）
                if ($cell.css("display") === "none") return;
                if (typeof this.offsetWidth !== "undefined" && typeof this.offsetHeight !== "undefined") {
                    if (this.offsetWidth === 0 && this.offsetHeight === 0) return;
                }
            }

            var rowspan = parseInt($cell.attr("rowspan") || 1, 10);
            var colspan = parseInt($cell.attr("colspan") || 1, 10);

            // 找到本行的下一个空位 c
            while (matrix[r][c]) c++;

            // 在所覆盖的区域内写入引用
            var rr, cc;
            for (var i = 0; i < rowspan; i++) {
                rr = r + i;
                if (!matrix[rr]) matrix[rr] = [];
                for (var j = 0; j < colspan; j++) {
                    cc = c + j;
                    matrix[rr][cc] = $cell; // 直接写入单元格引用
                }
            }
            c += colspan; // 本行列指针前移
        });
    });

    return matrix;
}

/** 取表头最底层（视觉叶子行）从左到右的“叶子列”数组（严格按列索引排序） */
function getHeaderLeafColumnsByVisualOrder($table) {
    var matrix = buildHeaderMatrix($table);
    if (!matrix.length) return [];

    // 找到最后一个有内容的行索引（避免稀疏矩阵导致的空行）
    var lastRowIndex = (function (mat) {
        for (var i = mat.length - 1; i >= 0; i--) {
            var row = mat[i];
            if (!row) continue;
            for (var j = 0; j < row.length; j++) {
                if (typeof row[j] !== "undefined" && row[j] !== null) {
                    return i;
                }
            }
        }
        return -1;
    })(matrix);

    var lastRow = lastRowIndex >= 0 ? matrix[lastRowIndex] : [];
    var leafs = [];

    // 从左到右扫最后一行，逐格取“覆盖该格”的单元格
    for (var c = 0; c < lastRow.length; c++) {
        var $cell = lastRow[c];

        // 如果选择“不计隐藏列”，则在这里再保护一次
        if (!INCLUDE_HIDDEN_HEADER_COLS && $cell && $cell.length) {
            if ($cell.css("display") === "none") {
                continue;
            }
            if (typeof $cell[0].offsetWidth !== "undefined" && typeof $cell[0].offsetHeight !== "undefined") {
                if ($cell[0].offsetWidth === 0 && $cell[0].offsetHeight === 0) {
                    continue;
                }
            }
        }

        // 注意：同一个单元格如果横向跨多列，按视觉仍然对应多个“叶子格”，这里保留重复（这是我们要的效果）
        leafs.push($cell);
    }
    return leafs;
}

/** 同步宽度：把 #DTtemplate 的首行 td 宽度赋给 #DTable 的叶子列 */
function syncHeaderWidthsFromTemplate($headerTable, $templateTable) {
    var headerLeafs = getHeaderLeafColumnsByVisualOrder($headerTable); // 按视觉顺序排列
    var $bodyFirstRowTds = $templateTable.find("tbody tr:first").children("td");

    debugger;

    var n = Math.min(headerLeafs.length, $bodyFirstRowTds.length);
    if (headerLeafs.length !== $bodyFirstRowTds.length) {
        // 仅提醒，不中断
        if (window.console && console.warn) {
            console.warn(
                "[对齐提示] 表头叶子列数(" + headerLeafs.length +
                ") 与 模板列数(" + $bodyFirstRowTds.length + ") 不一致，将按最小长度(" + n + ")对齐。"
            );
        }
    }

    // 建议固定布局，避免内容撑破
    // $headerTable.css("table-layout", "fixed");
    // $templateTable.css("table-layout", "fixed");

    for (var i = 0; i < n; i++) {
        var $leafCell = headerLeafs[i];
        var $tplCell  = $bodyFirstRowTds.eq(i);

        // 低版本浏览器用 outerWidth，确保含边框；如需纯内容宽可改 .width()
        // var w = $tplCell.outerWidth();
        // var w = parseFloat($tplCell.outerWidth().toFixed(2)); // 保留两位小数

        var w = $tplCell[0].getBoundingClientRect().width;

        // 兜底：某些隐藏列 outerWidth 为 0，可尝试用原始 orgwidth
        if (!w) {
            var orgw = parseInt($tplCell.attr("orgwidth") || $tplCell.css("width") || 0, 10);
            if (orgw) w = orgw;
        }

        if ($leafCell && $leafCell.length) {
            // 既设 <td> 宽，也可额外给它所在列增加最小宽限制
            $leafCell.css("width", w + "px");
        }
    }

    $headerTable.css("width", $templateTable.width() + "px");
}

/** 初始化与重新对齐（在首屏渲染、窗口 resize、字体加载变化等时机调用） */
function alignTwoTables() {
    var $header = $("#DTable");
    var $tpl    = $("#DTtemplate");

    if (!$header.length || !$tpl.length) return;

    syncHeaderWidthsFromTemplate($header, $tpl);
}