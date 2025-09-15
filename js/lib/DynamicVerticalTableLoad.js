/**
 * 初始化动态垂直表格
 * @param {*} params 
 * @returns 
 */
function initDynamicVerticalTable(params) {
    var retData = params.OriginalTemplate;
    var dynamicData = params.Datas || []; // 假设接口返回对象存在 params.Datas

    // 渲染模板（用户原始代码）
    var contentHtml = retData.replace(/{\|-/g, ' ');
    contentHtml = contentHtml.replace(/-\|}/g, ' ');
    $("#content").html(contentHtml);

    $("#DynamicVerticalTable").wrapAll("<div class='tableWrap'></div>");

    var bl_RemarksHeight = $(".Remarks").height(); //备注区域的高度
    var bl_middleOffsetTop = $("#middle").offset().top; //中间区域的顶部偏移

    $(".tableWrap").css("height", docHeight - bl_RemarksHeight - bl_middleOffsetTop - 125);

    if (!dynamicData || dynamicData.length === 0) { // 初始化每一个存在title的标签加上id属性
        $("#DynamicVerticalTable [title]").each(function () {
            var $el = $(this);
            var title = $el.attr("title");
            if (title) {
                $el.attr("id", title);
            }
        }); 
        // ---------- 绑定 ClickDefaultValue 行的行为：点击时写默认值 ----------
        applyClickDefaultHandlers();
        return;
    }

    var dataCount = dynamicData.length;

    // 顶部“日期”表头合并列（保留你的 DOM 结构：表 id 这里用 DynamicVerticalTable）
    var $headerRow = $("#DynamicVerticalTable tr").first();
    $headerRow.find("td").filter(function () {
        return $(this).attr("bl_td_type") === "dynamic_column";
    }).attr("colspan", dataCount);


    // ---------- 主体：重建每一行（保持模板控件不丢失） ----------
    $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
        var $tr = $(this);
        var binding = ($tr.attr("data_binding") || "").trim();
        if (!binding) return;

        // 特殊：日期行单独处理（只做多列生成，header colspan 已设置）
        if (binding.toLowerCase() === "date") {
            var newTds = [];
            // 使用行中最后一个 td 作为模板克隆（保留控件结构）
            var $tpl = $tr.children("td").last();
            for (var i = 0; i < dynamicData.length; i++) {
                var rowData = dynamicData[i] || {};
                var $clone = $tpl.clone(true);
                // 找到 title='date' 的控件并赋值（设置 property & attribute）
                var $dateEl = $clone.find("[title='date']").first();

                debugger;
                $dateEl.attr("id", $dateEl.attr('title'));

                setElementValue($dateEl, normalizeValue("date", rowData["date"]));
                newTds.push($clone);
            }
            $tr.empty().append(newTds);
            // 标记该行不是 all-single（它是按列展开的）
            $tr.attr("data-all-single", "false");
            return;
        }

        var fields = binding.split("|").map(function (s) { return s.trim(); });
        var $originalTds = $tr.children("td");
        var newTds = [];

        // 行级标志：默认 true，遇到任意“需按列扩展”的单元则设 false
        var rowAllSingle = true;

        $originalTds.each(function () {
            var $td = $(this);

            // 找出该 td 内匹配本行 data_binding 的 title 元素
            var $matchEls = $td.find("[title]").filter(function () {
                var t = $(this).attr("title");
                return t && fields.indexOf(t) > -1;
            });

            // 如果 td 内没有匹配到 title —— 可能是固定文字列或复选框列（checkbox td 的控件 title 可能为 "checkbox"）
            if ($matchEls.length === 0) {
                // ✅ 特判：checkbox 单元格——若存在 checkbox input，则把它当作可按列扩展的单元处理
                var isCheckboxCell = $td.find("input[type='checkbox']").length > 0 || $td.find("[title='checkbox']").length > 0;
                if (isCheckboxCell) {
                    // 需要按数据条数循环克隆（每条数据一列）
                    for (var i = 0; i < dynamicData.length; i++) {
                        var rowData = dynamicData[i] || {};
                        var $clone = $td.clone(true);

                        // 找到真实 checkbox input
                        var $cb = $clone.find("input[type='checkbox']").first();

                        $cb.attr("id", $cb.attr('title'));

                        // 优先取后端的 'checkbox' 字段，否则取 SysNo 或第一绑定字段
                        var boundVal = (rowData.hasOwnProperty('checkbox')) ? rowData['checkbox'] :
                            (rowData.hasOwnProperty('SysNo') ? rowData['SysNo'] : (rowData[fields[0]] || ""));

                        // 赋值：checked 状态和 value/data-sysno 属性（保证 F12 可见）
                        setElementValue($cb, boundVal);
                        // 额外标记该复选框对应的行标识（便于删除/后端识别）
                        if (rowData.SysNo != null) {
                            $cb.attr('data-sysno', rowData.SysNo);
                            $cb.attr('value', String(rowData.SysNo));
                        } else {
                            $cb.attr('value', String(boundVal));
                        }

                        newTds.push($clone);
                    }
                    // 该 td 属于“按列扩展”单元 -> 本行不能是全 single
                    rowAllSingle = false;
                    return; // 继续下一个 td
                } else {
                    // 普通固定列(例如“项目”那类文字列) —— 保留原样
                    var $clone = $td.clone(true);
                    var $titleEl = $clone.find("[title]").first();
                    $titleEl.attr("id", $titleEl.attr('title'));
                    newTds.push($clone);
                    return;
                }
            }

            // 有匹配的 title 元素（说明这个 td 是“数据单元”）
            // 判断该 td 内匹配元素是否全部为 binding_type=single
            var $singleEls = $matchEls.filter(function () {
                return ($(this).attr("binding_type") || "").toLowerCase() === "single";
            });
            var allSingle = ($singleEls.length === $matchEls.length);

            if (allSingle) {
                // 只保留 1 份 td，并绑定最后一条数据的值（single 不参与多列循环）
                var $keep = $td.clone(true);
                var last = dynamicData[dynamicData.length - 1] || {};
                $matchEls.each(function () {
                    var title = $(this).attr("title");
                    var $elInClone = $keep.find("[title='" + title + "']").first();
                    $elInClone.attr("id", $elInClone.attr('title'));
                    setElementValue($elInClone, normalizeValue(title, last[title]));
                });
                newTds.push($keep);
                // 该 td 是 single，不强制把 rowAllSingle 设 false（继续判断其它 td）
            } else {
                // 存在“非 single”的元素，需要按数据条数循环克隆（每条数据一列）
                for (var i = 0; i < dynamicData.length; i++) {
                    var rowData = dynamicData[i] || {};
                    var $clone = $td.clone(true);

                    // 仅给“非single”的匹配元素绑定对应数据
                    $clone.find("[title]").each(function () {
                        var $el = $(this);
                        var title = $el.attr("title");
                        if (!title || fields.indexOf(title) === -1) return;

                        $el.attr("id", $el.attr('title'));

                        var isSingle = (($el.attr("binding_type") || "").toLowerCase() === "single");
                        if (isSingle) {
                            // single 不参与循环：保持模板原样
                            return;
                        }
                        setElementValue($el, normalizeValue(title, rowData[title]));
                    });

                    // 如果该 clone 包含 checkbox input（title 不匹配时），也尝试绑定
                    var $cbLocal = $clone.find("input[type='checkbox']").first();
                    if ($cbLocal.length) {
                        var boundValLocal = (rowData.hasOwnProperty('checkbox')) ? rowData['checkbox'] :
                            (rowData.hasOwnProperty('SysNo') ? rowData['SysNo'] : "");
                        setElementValue($cbLocal, boundValLocal);
                        if (rowData.SysNo != null) {
                            $cbLocal.attr('data-sysno', rowData.SysNo);
                            $cbLocal.attr('value', String(rowData.SysNo));
                            $cbLocal.attr('id', $cbLocal.attr('title'));
                        }
                    }

                    newTds.push($clone);
                }
                // 该 td 参与列扩展 -> 标记本行不是 allSingle
                rowAllSingle = false;
            }
        }); // end $originalTds.each

        // 保存行是否为全 single 的标志（后面 add/import 时会用到）
        $tr.attr("data-all-single", rowAllSingle ? "true" : "false");

        // 用重建后的单元格替换当前行
        $tr.empty().append(newTds);
    }); // end each row

    // ---------- 绑定 ClickDefaultValue 行的行为：点击时写默认值 ----------
    applyClickDefaultHandlers();
}

// #region==================== 辅助函数 ====================

/**
 * 设置元素的值【将值写回到模板原控件（同时设置 property + attribute，保证 F12 可见）】
 * @param {*} $el 
 * @param {*} value 
 * @returns 
 */
function setElementValue($el, value) {
    if (!$el || !$el.length) return;

    // 处理 checkbox：若 value 为 "√"、"true"、"1" 等则 checked
    if ($el.is("input[type='checkbox']")) {
        var v = (value == null ? "" : String(value)).trim();
        var checked = (v === "√" || v.toLowerCase() === "true");
        $el.prop("checked", checked);
        if (checked) $el.attr("checked", "checked");
        else $el.removeAttr("checked");
        // 也设置 value attribute（便于后续读取）
        if (value != null && value !== "") $el.attr("value", String(value));
        else $el.attr("value", "");
        return;
    }

    // 通用输入控件
    if ($el.is("input[type='text'], input[type='hidden'], input[type='number'], input[type='date'], input[type='time']")) {
        $el.val(value == null ? "" : value);
        $el.attr("value", value == null ? "" : String(value));
    } else if ($el.is("select")) {
        $el.val(value == null ? "" : value);
        // 设置 selected 属性（为可见性起见）
        $el.find("option").prop("selected", false).filter(function () {
            return $(this).val() == (value == null ? "" : value);
        }).prop("selected", true);
    } else if ($el.is("textarea")) {
        $el.val(value == null ? "" : value);
        $el.text(value == null ? "" : value);
    } else {
        // 其他（span, div等）写 text
        $el.text(value == null ? "" : value);
    }
}

/**
 * 读取元素的值（保存时使用）
 * @param {*} $el 
 * @returns 
 */
function readElementValue($el) {
    if (!$el || !$el.length) return "";
    if ($el.is("input[type='checkbox']")) {
        // 优先读取 data-sysno 或 value，再 fallback 到 checked 状态
        var ds = $el.attr('data-sysno');
        if (ds != null && ds !== "") return ds;
        var valAttr = $el.attr('value');
        if (valAttr != null && valAttr !== "") return valAttr;
        return $el.prop('checked') ? "1" : "0";
    } else if ($el.is("input, select, textarea")) {
        return $el.val();
    } else {
        return $el.text();
    }
}

/**
 * 更新日期表头的列跨度【动态更新“日期”表头的 colspan】
 */
function updateDateHeaderColspan() {
    var cols = getDataColumnCount();
    var $headerRow = $("#DynamicVerticalTable tr").first();
    $headerRow.find("td").filter(function () {
        return $(this).attr("bl_td_type") === "dynamic_column";
    }).attr("colspan", cols);
}


/**
 * 获取当前页面所有列个数（按行中数据单元计数，取最大值）
 * @returns 
 */
function getDataColumnCount() {
    var max = 0;
    $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
        var count = 0;
        $(this).children("td").each(function () {
            var $this = $(this);
            // 视为数据单元的标准：包含 title 可绑定元素 或 input/select/checkbox
            if ($this.find("[title]").length > 0 || $this.find("input,select,textarea").length > 0) {
                count++;
            }
        });
        if (count > max) max = count;
    });
    return max;
}

/**
 * 收集每列的数据对象（每列一个对象）
 * @returns 
 */
function collectColumnsData() {
    var cols = getDataColumnCount();
    var colObjs = [];
    // 1) 逐列收集（忽略 single）
    for (var c = 0; c < cols; c++) {
        var obj = {};
        var isSingleCol = false;    // 是否是单例标题列

        $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
            var $tr = $(this);
            if ($tr.attr("data-all-single") === "true") {
                // 行级 single（只保留 1 个单元的行）在本步骤也跳过
                isSingleCol = true;
                return;
            }

            var $dataTds = $tr.children("td").filter(function () {
                var $td = $(this);
                return $td.find("[title][binding_type!='single']").length > 0;
            });

            var $cell = $dataTds.eq(c);
            if ($cell.length === 0) return;

            // 遍历 cell 内的 title 元素 —— 忽略 binding_type=single
            $cell.find("[title]").each(function () {
                var $el = $(this);
                var title = $el.attr("title");
                var bindingType = ($el.attr("binding_type") || "").toLowerCase();
                if (!title) return;
                if (bindingType === "single") return; // ⭐ 忽略 single

                var val = readElementValue($el);
                obj[title] = val;
            });

            // 没有 title 的 checkbox（如果存在），按 checkbox 或 SysNo 兜底
            var $cb = $cell.find("input[type='checkbox']").first();
            if ($cb.length && !$cb.attr("title")) {
                var cbTitle = "checkbox";
                var cbVal = readElementValue($cb);
                obj[cbTitle] = cbVal;
            }
        });

        if (!isSingleCol && Object.keys(obj).length > 0) {
            colObjs.push(obj);
        }
    }

    // 2) 全页面收集 single 字段，追加到每个对象（值为数组）
    var singlesMap = {}; // title -> array<value>
    $("#DynamicVerticalTable [binding_type='single'][title]").each(function () {
        var $el = $(this);
        var t = $el.attr("title");
        var v = readElementValue($el);
        if (!singlesMap[t]) singlesMap[t] = [];
        singlesMap[t].push(v);
    });

    for (var i = 0; i < colObjs.length; i++) {
        var obj = colObjs[i];
        for (var key in singlesMap) {
            if (Object.prototype.hasOwnProperty.call(singlesMap, key)) {
                // 每个对象都追加该 single 字段（数组）
                obj[key] = (singlesMap[key] || [])[0]; // 取第一个元素
            }
        }
    }

    return colObjs;
}


/**
 * 添加一个空列（新增数据时使用）
 */
function addEmptyColumn() {
    // var cols = getDataColumnCount();
    // 对每一行处理：若 data-all-single=true 则跳过；否则按行 clone 最后一个数据单元并清空值（date 自动设置为当前时间）
    $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
        var $tr = $(this);
        if ($tr.attr("data-all-single") === "true") {
            // single 行不参与列扩展
            return;
        }
        var $dataTds = $tr.children("td").filter(function () {
            var $td = $(this);
            return $td.find("[title]").length > 0 || $td.find("input,select,textarea").length > 0;
        });
        // 以最后一个数据单元作为模板
        var $tpl = $dataTds.last();
        if ($tpl.length === 0) {
            // 若没有找到数据模板单元，直接跳过
            return;
        }
        // 在 clone 前插入一个复选框 td
        var $clone = $tpl.clone(true);

        // 清空 clone 中的可编辑值（保留结构）
        $clone.find("[title], input, select, textarea").each(function () {
            var $el = $(this);
            if ($el.attr('title') === 'checkbox') {
                $el.find('input[type="checkbox"]').prop('checked', false);
                $el.find('input[type="checkbox"]').val('');
            }
            else {
                if ($el.is("input[type='checkbox']")) {
                    $el.prop('checked', false);
                    $el.removeAttr('checked');
                    $el.attr('value', '');
                    $el.removeAttr('data-sysno');
                } else if ($el.is("input, textarea, select")) {
                    $el.val('');
                    $el.attr('value', '');
                    $el.find("option").prop("selected", false);
                } else {
                    $el.text('');
                }
            }
        });

        // 如果该 clone 中有 date 控件，赋当前东8区时间（格式：YYYY-MM-DD HH:mm）
        var $dateEl = $clone.find("[title='date']").first();
        if ($dateEl.length) {
            setElementValue($dateEl, getNowInUTC8String());
        }
        $tr.append($clone);
    });
    updateDateHeaderColspan();
}

/**
 * 导入上一列数据（导入上一条数据时使用）
 */
function importPreviousColumn() {
    // 对每一行处理：若 data-all-single=true 则跳过；否则按行 clone 最后一个数据单元并清空值（date 自动设置为当前时间）
    $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
        var $tr = $(this);
        if ($tr.attr("data-all-single") === "true") {
            // single 行不参与列扩展
            return;
        }
        var $dataTds = $tr.children("td").filter(function () {
            var $td = $(this);
            return $td.find("[title]").length > 0 || $td.find("input,select,textarea").length > 0;
        });
        // 以最后一个数据单元作为模板
        var $tpl = $dataTds.last();
        if ($tpl.length === 0) {
            // 若没有找到数据模板单元，直接跳过
            return;
        }
        // 在 clone 前插入一个复选框 td
        var $clone = $tpl.clone(true);

        // 清空 clone 中的可编辑值（保留结构）
        $clone.find("[title], input, select, textarea").each(function () {
            var $el = $(this);
            if ($el.attr('title') === 'checkbox') {
                $el.find('input[type="checkbox"]').prop('checked', false);
                $el.find('input[type="checkbox"]').val('');
            }
        });

        // 如果该 clone 中有 date 控件，赋当前东8区时间（格式：YYYY-MM-DD HH:mm）
        var $dateEl = $clone.find("[title='date']").first();
        if ($dateEl.length) {
            setElementValue($dateEl, getNowInUTC8String());
        }

        var $autographEl = $clone.find("[title='autograph']").first();
        if ($autographEl.length) {
            setElementValue($autographEl, $main.getLocalData().UserName);
        }



        $tr.append($clone);
    });
    updateDateHeaderColspan();
}

/**
 * 获取全部列中 checkbox 的值（data-sysno 或 value）
 * @returns 
 */
function getSelectedCheckboxValues() {
    var arr = [];
    var cols = getDataColumnCount();
    for (var c = 0; c < cols; c++) {
        // 在每列中找 checkbox（若存在）
        var found = false;
        $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
            var $tr = $(this);
            var $dataTds = $tr.children("td").filter(function () {
                var $td = $(this);
                return $td.find("[title]").length > 0 || $td.find("input,select,textarea").length > 0;
            });
            var $cell = $dataTds.eq(c);
            if ($cell.length) {
                var $cb = $cell.find("input[type='checkbox']").first();
                if ($cb.length && $cb.prop('checked')) {
                    var v = readElementValue($cb);
                    arr.push(v);
                    found = true;
                    return false; // break this each
                }
            }
        });
        // if (!found) {
        //     // 如果该列没有 checkbox，可 push null 或 skip，按需求决定，这里 push null 占位
        //     arr.push(null);
        // }
    }
    return arr;
}

/**
 * 绑定单次点击事件，给指定元素赋默认值
 */
function applyClickDefaultHandlers() {
    $("#DynamicVerticalTable .DynamicVerticalTableTr").each(function () {
        var $tr = $(this);
        var defaultVal = $tr.attr("ClickDefaultValue");
        if (!defaultVal) return;
        // 先解绑旧 handler，避免重复绑定
        $tr.find("[title][binding_type!='single']").off("click.assignDefault").on("click.assignDefault", function (e) {
            var $el = $(this);
            if (!$el.val()){
            // 点击时给控件赋默认值（支持 input/select/checkbox/other）
            if ($el.is("input[type='checkbox']")) {
                // checkbox 点击即设为默认（若默认Val 能解析为 true）
                setElementValue($el, defaultVal);
            } else {
                setElementValue($el, defaultVal);
            }
        }
        });
    });
}

// 获取东8区当前时间字符串（格式：YYYY-MM-DD HH:mm）
/**
 * 获取东8区当前时间字符串（格式：YYYY-MM-DD HH:mm）
 * @returns {string}
 */
function getNowInUTC8String() {
    var now = new Date();
    // 将本地时间转换到 UTC 毫秒数，然后加 8 小时
    var utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    var t = new Date(utc + 8 * 3600000);
    var y = t.getFullYear();
    var m = ("0" + (t.getMonth() + 1)).slice(-2);
    var d = ("0" + t.getDate()).slice(-2);
    var hh = ("0" + t.getHours()).slice(-2);
    var mm = ("0" + t.getMinutes()).slice(-2);
    return y + "-" + m + "-" + d + " " + hh + ":" + mm;
}

// 时间格式化（保持你原来的 normalizeValue 行为）
/**
 * 格式化单元格的值
 * @param {string} title
 * @param {any} v
 * @returns {string}
 */
function normalizeValue(title, v) {
    if (v == null) return "";
    var key = (title || "").toLowerCase();
    if (key === "date" || key.indexOf("date") >= 0) {
        // 时间戳（毫秒/秒）简易识别
        var num = Number(v);
        if (!isNaN(num)) {
            if (num < 1e12) num = num * 1000; // 可能是秒
            var d = new Date(num);
            if (!isNaN(d.getTime())) {
                var y = d.getFullYear();
                var m = ("0" + (d.getMonth() + 1)).slice(-2);
                var dd = ("0" + d.getDate()).slice(-2);
                var hours = ("0" + (d.getHours())).slice(-2); // 东8区调整
                var minutes = ("0" + d.getMinutes()).slice(-2);
                return y + "-" + m + "-" + dd + " " + hours + ":" + minutes;
            }
        }
    }
    return v;
}
// #endregion