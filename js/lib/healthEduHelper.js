var healthEduCfgPath = '../../json/healthEduConfig.json'; // 修改为你的实际配置文件路径

// 运行时全局变量
var __HE_currentTreeData = null;
var __HE_currentTreeRenderId = null;
var __HE_currentContentFieldName = 'treeCheckedContent';
var __HE_currentBasicInfoCfg = null;
var __HE_fullCfg = null;
var __HE_fieldToNodeIds = {}; // fieldName -> [nodeId]

// ---------- 公共工具 ----------
function GetAllLastChildren(node) {
    var lastChildren = [];
    if (!node) return lastChildren;
    if (node.children == undefined || node.children.length === 0) {
        lastChildren.push(node);
    } else {
        for (var i = 0; i < node.children.length; i++) {
            var cs = GetAllLastChildren(node.children[i]);
            for (var j = 0; j < cs.length; j++) lastChildren.push(cs[j]);
        }
    }
    return lastChildren;
}
function addUniqueId(node) {
    try { if (!node.id) node.id = 'nid_' + Math.floor(Math.random() * 1000000); } catch (e) { }
    if (node.children && node.children.length > 0) {
        for (var i = 0; i < node.children.length; i++) addUniqueId(node.children[i]);
    }
}
function findNodeByTitle(node, titleToFind) {
    if (!node) return null;
    if (node.title === titleToFind) return node;
    if (node.children && node.children.length > 0) {
        for (var i = 0; i < node.children.length; i++) {
            var r = findNodeByTitle(node.children[i], titleToFind);
            if (r) return r;
        }
    }
    return null;
}
function setCheckBoxSelected(arr) {
    for (var i = 0; i < arr.length; i++) {
        var parts = (arr[i] || '').split(',');
        if (parts.length < 2) continue;
        var name = parts[0], value = parts[1];
        $('input[name="' + name + '"]').each(function () {
            try {
                if ($(this).val() === value) $(this).prop('checked', true);
            } catch (e) { }
        });
    }
}
function getCheckBoxSelectValue(name) {
    var res = [];
    $('input[name="' + name + '"]').each(function () {
        try { if ($(this).prop('checked')) res.push($(this).val()); } catch (e) { }
    });
    return res.join(',');
}
function formatDateShort(d) {
    function p(n) { return n < 10 ? '0' + n : n; }
    if (!d) d = new Date();
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

// ---------- 内部辅助：按 id 查找节点（递归） ----------
function __HE_findNodeById(nodes, id) {
    if (!nodes) return null;
    for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].id === id) return nodes[i];
        if (nodes[i].children && nodes[i].children.length) {
            var r = __HE_findNodeById(nodes[i].children, id);
            if (r) return r;
        }
    }
    return null;
}
function __HE_collectCheckedIds(checkedArr) {
    var ids = [];
    if (!checkedArr || !checkedArr.length) return ids;
    for (var i = 0; i < checkedArr.length; i++) {
        var nd = checkedArr[i];
        if (nd.id) ids.push(nd.id);
        if (nd.children && nd.children.length) {
            var childIds = __HE_collectCheckedIds(nd.children);
            for (var j = 0; j < childIds.length; j++) ids.push(childIds[j]);
        }
    }
    return ids;
}
function __HE_setCheckedByIds(nodes, idArr) {
    if (!nodes || !nodes.length) return;
    for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.checked = ($.inArray(n.id, idArr) !== -1);
        if (n.children && n.children.length) __HE_setCheckedByIds(n.children, idArr);
    }
}

// ---------- 辅助：父节点映射（构建 id->parentNode） ----------
function __HE_buildParentMap(nodes, parent, map) {
    if (!nodes) return;
    for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (parent && parent.id) map[n.id] = parent;
        if (n.children && n.children.length) __HE_buildParentMap(n.children, n, map);
    }
}

// ---------- 辅助：字符串标准化 ----------
function __HE_normString(s) {
    if (!s) return '';
    // 去掉冒号、空白、尾部的 token 等
    return (s + '').replace(/\$\$\$\$\$\$/g, '').replace(/[:：\s\u3000]+$/g, '').replace(/^\s+|\s+$/g, '');
}

// ---------- 映射占位符到字段（全面升级：更精准、父上下文、组内顺序分配） ----------
function __HE_mapPlaceholdersToFields(treeNodes, fields) {
    __HE_fieldToNodeIds = {}; // reset
    if (!treeNodes || !treeNodes.length || !fields || !fields.length) return;

    // ensure every node has _origTitle
    function _walkSetOrig(nodes) {
        if (!nodes) return;
        for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            n._origTitle = n._origTitle || n.title;
            if (n.children && n.children.length) _walkSetOrig(n.children);
        }
    }
    _walkSetOrig(treeNodes);

    // build parent map
    var parentMap = {};
    __HE_buildParentMap(treeNodes, null, parentMap);

    // prepare field index and assigned mark
    var fieldByName = {};
    for (var fi = 0; fi < fields.length; fi++) {
        var ff = fields[fi];
        fieldByName[ff.name] = ff;
        ff._assigned = ff._assigned || false;
    }

    // helper: try to assign one node -> best field by priority
    function tryAssignField(node) {
        if (!node || !(node._origTitle || '').indexOf) return null;
        var token = '$$$$$$';
        var orig = node._origTitle || '';
        if (orig.indexOf(token) === -1) return null; // only care token nodes

        // 1) bindToNodeId exact (highest), and not assigned
        for (var f1 = 0; f1 < fields.length; f1++) {
            var fld1 = fields[f1];
            if (fld1.bindToNodeId && fld1.bindToNodeId === node.id && !fld1._assigned) {
                fld1._assigned = true;
                return fld1;
            }
        }

        // 2) exact bindToTitle match (==)
        for (var f2 = 0; f2 < fields.length; f2++) {
            var fld2 = fields[f2];
            if (fld2.bindToTitle && fld2.bindToTitle === orig && !fld2._assigned) {
                fld2._assigned = true;
                return fld2;
            }
        }

        // 3) bindToTitle contains non-token prefix (e.g. "护理级别：$$$$$$")
        for (var f3 = 0; f3 < fields.length; f3++) {
            var fld3 = fields[f3];
            if (fld3.bindToTitle && fld3.bindToTitle.indexOf(token) !== -1 && !fld3._assigned) {
                var prefix = (fld3.bindToTitle || '').replace(token, '').trim();
                if (prefix && orig.indexOf(prefix) !== -1) {
                    fld3._assigned = true;
                    return fld3;
                }
            }
        }

        // 4) label vs node prefix: compare node label (text before token) with field.label
        var nodePrefix = __HE_normString(orig);
        for (var f4 = 0; f4 < fields.length; f4++) {
            var fld4 = fields[f4];
            if (!fld4._assigned) {
                var lab = __HE_normString(fld4.label || fld4.name || '');
                if (lab && nodePrefix && lab === nodePrefix) {
                    fld4._assigned = true;
                    return fld4;
                }
            }
        }

        // 5) parent-context match: if field.label contains parent title or parent label contains field.label
        var parent = parentMap[node.id];
        var parentPrefix = parent ? __HE_normString(parent._origTitle || parent.title) : '';
        if (parentPrefix) {
            for (var f5 = 0; f5 < fields.length; f5++) {
                var fld5 = fields[f5];
                if (!fld5._assigned) {
                    var lab5 = (fld5.label || '') + '';
                    if (lab5.indexOf(parentPrefix) !== -1 || parentPrefix.indexOf(lab5) !== -1) {
                        fld5._assigned = true;
                        return fld5;
                    }
                    // 也检查 field.name 是否含有 parentPrefix 的拼音/英文关键字（保守不实现）
                }
            }
        }

        // 6) 父组（同一个 parent）顺序分配：如果父内有多个 token 子节点 && 有相同数量未分配的 fields（且这些 fields 的 bindToTitle === '$$$$$$' 或 bindToTitle 未指定）
        if (parent) {
            var siblings = parent.children || [];
            var tokenSiblings = [];
            for (var si = 0; si < siblings.length; si++) {
                if ((siblings[si]._origTitle || '').indexOf(token) !== -1) tokenSiblings.push(siblings[si]);
            }
            // collect candidate fields (not assigned, bindToTitle is empty or just token)
            var candFields = [];
            for (var cf = 0; cf < fields.length; cf++) {
                var fcf = fields[cf];
                var bt = fcf.bindToTitle || '';
                if (!fcf._assigned && (bt === '' || bt === token || bt === ('$' + '$' + '$' + '$' + '$' + '$'))) {
                    candFields.push(fcf);
                }
            }
            // if counts match, then assign by relative index: find index of this node among tokenSiblings, map to candFields in order of basicInfo.fields (fields order)
            if (tokenSiblings.length > 0 && tokenSiblings.length === candFields.length) {
                // find index
                var idx = -1;
                for (var t = 0; t < tokenSiblings.length; t++) {
                    if (tokenSiblings[t].id === node.id) { idx = t; break; }
                }
                if (idx !== -1 && idx < candFields.length) {
                    // candFields must keep original order as in fields[]: already created in fields order
                    var assign = candFields[idx];
                    if (assign) { assign._assigned = true; return assign; }
                }
            }
        }

        // 7) 最后回退：找第一个 bindToTitle 包含 token 的未分配 field
        for (var f7 = 0; f7 < fields.length; f7++) {
            var fld7 = fields[f7];
            var bt7 = fld7.bindToTitle || '';
            if (!fld7._assigned && bt7.indexOf(token) !== -1) {
                fld7._assigned = true;
                return fld7;
            }
        }

        // 8) 无匹配，返回 null
        return null;
    }

    // walk nodes and assign
    function _walk(nodes) {
        if (!nodes) return;
        for (var i = 0; i < nodes.length; i++) {
            var nd = nodes[i];
            var assignedField = tryAssignField(nd);
            if (assignedField) {
                nd._bindFieldName = assignedField.name;
                if (!__HE_fieldToNodeIds[assignedField.name]) __HE_fieldToNodeIds[assignedField.name] = [];
                __HE_fieldToNodeIds[assignedField.name].push(nd.id);
            } else {
                // no mapped field found
                nd._bindFieldName = nd._bindFieldName || undefined;
            }
            if (nd.children && nd.children.length) _walk(nd.children);
        }
    }
    _walk(treeNodes);
}

// ---------- 更新某字段对应节点标题（只更新绑定到该字段的节点） ----------
function __HE_updateNodeTitlesFromField(fieldCfg, fieldValue) {
    if (!__HE_currentTreeData) return;
    var token = '$$$$$$';
    var mappedIds = __HE_fieldToNodeIds[fieldCfg.name] || [];

    // normalize incoming fieldValue: array or string
    var v = fieldValue;
    if (Array.isArray(v)) v = v.join(',');
    v = (v === undefined || v === null) ? '' : ('' + v);

    // If there are explicit mapped ids, update only them
    if (mappedIds && mappedIds.length > 0) {
        for (var i = 0; i < mappedIds.length; i++) {
            var nid = mappedIds[i];
            var node = __HE_findNodeById(__HE_currentTreeData, nid);
            if (!node) continue;
            node._origTitle = node._origTitle || node.title;
            if (v && v.length) node.title = node._origTitle.replace(token, v);
            else node.title = node._origTitle;
        }
    } 

    // Re-render tree and preserve checked nodes
    // try {
    //     var prevChecked = [];
    //     try { prevChecked = __HE_collectCheckedIds(layui.tree.getChecked(__HE_currentTreeRenderId || 'treeObject') || []); } catch (e) { prevChecked = []; }
    //     __HE_setCheckedByIds(__HE_currentTreeData, prevChecked);
    //     layui.use('tree', function () {
    //         layui.tree.render({
    //             elem: '#bestlay_treeContent_object',
    //             data: __HE_currentTreeData,
    //             showCheckbox: true,
    //             id: __HE_currentTreeRenderId || 'treeObject',
    //             oncheck: __HE_oncheckHandler
    //         });
    //     });
    // } catch (e) { console.error(e); }
    // 🔥 直接更新 DOM，不重新 render 整棵树
    try {
        var $nodeTitle = $('[data-id="' + nid + '"]').find('.layui-tree-txt');
        if ($nodeTitle && $nodeTitle.length) {
            $nodeTitle.text(node.title);
        }
    } catch (e) { console.warn('更新节点 DOM 失败:', e); }
}

// ---------- oncheck 统一处理（含占位符校验 & 内容追加/移除） ----------
// 该逻辑未改动核心，只确保当字段存在默认值时不会阻塞（因为默认值会在渲染后被自动同步）
function __HE_oncheckHandler(obj) {
    try {
        var contentEl = $('#' + __HE_currentContentFieldName);
        var cur = (contentEl && contentEl.val()) ? contentEl.val() : '';
        var leaves = GetAllLastChildren(obj.data);

        // 1. 校验是否含 token 且绑定的基础信息已填写
        var needBlock = false;
        var blockLabel = '';
        debugger;
        if (leaves && leaves.length) {
            for (var ii = 0; ii < leaves.length; ii++) {
                var leaf = leaves[ii];
                if (leaf._origTitle && leaf._origTitle.indexOf('$$$$$$') !== -1) {
                    var bindFieldName = leaf._bindFieldName || obj.data._bindFieldName || null;
                    var mappedCfg = null;
                    if (bindFieldName && __HE_currentBasicInfoCfg && __HE_currentBasicInfoCfg.fields) {
                        for (var fidx = 0; fidx < __HE_currentBasicInfoCfg.fields.length; fidx++) {
                            if (__HE_currentBasicInfoCfg.fields[fidx].name === bindFieldName) {
                                mappedCfg = __HE_currentBasicInfoCfg.fields[fidx];
                                break;
                            }
                        }
                    }
                    var currentVal = '';
                    if (mappedCfg) {
                        // checkbox handled as getCheckBoxSelectValue
                        if (mappedCfg.type === 'checkbox') currentVal = getCheckBoxSelectValue(mappedCfg.name);
                        else currentVal = $('#' + mappedCfg.name).length ? $('#' + mappedCfg.name).val() : '';
                        blockLabel = mappedCfg.label;
                    }
                    if (!currentVal || currentVal.length === 0) {
                        needBlock = true;
                        break; // 一旦发现没填，立即终止
                    }
                }
            }
        }

        if (needBlock) {
            
            // 通过DOM操作取消选中状态
            var objCheckbox = $(obj.elem).find('.layui-form-checkbox');
            var isChecked = objCheckbox.hasClass('layui-form-checked');
            try {
                if(isChecked) {
                    objCheckbox.click(); // 模拟再次点击取消选中
                    alert('您所选择的项目中包含【$$$$$$】需要补充的项目，请先在右边补充好相应的内容后再操作项目选择，否则将不能选中项目！\n' + (blockLabel || '对应内容') + '，才能选择此项目。');
                    // layui.layer.msg('请先填写：' + (blockLabel || '对应内容') + '，才能选择此项目。', { icon: 0 });
                }
            } 
            catch (e) 
            { 
                if(isChecked) {
                    alert('请先填写：' + (blockLabel || '对应内容') + '，才能选择此项目。'); 
                }
            }
            
            return;
        }

        // 2. 正常逻辑：追加/删除宣教内容
        var piece = '';
        for (var ii2 = 0; ii2 < leaves.length; ii2++) {
            if(cur.indexOf(leaves[ii2].title) === -1) 
                piece += leaves[ii2].title + '；';
        }

        debugger
        if (obj.checked) {
            if (piece.length > 0) {
                var firstLeaf = leaves[0] ? leaves[0].title : '';
                if (cur.indexOf(firstLeaf) === -1) {
                    contentEl.val((cur ? cur : '') + piece);
                } else {
                    contentEl.val(cur + piece);
                }
            }
        } else {
            for (var jj = 0; jj < leaves.length; jj++) {
                var re = new RegExp(leaves[jj].title + '；', 'g');
                cur = cur.replace(re, '');
            }
            contentEl.val(cur);
        }
    } catch (e) {
        console.error(e);
    }
}


// ---------- 主渲染函数（加载 JSON 并渲染 fields + tree） ----------
/*
  healthEduConfigName: 文件名（如果 healthEduCfgPath 指向目录，可传文件名）
  onlyShowNodesForEdit: 编辑模式时是否只显示某个父节点
  editContext: { treeNodeId: <hzjsxj 字段对应的节点 title>, treeCheckedContent: <cs 字段> }
  callback(basicInfoCfg, treeData, fullCfg)
*/
function loadHealthEduConfigAndRender(healthEduConfigNameOrPath, onlyShowNodesForEdit, editContext, callback) {
    var cfgPathToUse = healthEduCfgPath;
    if (healthEduConfigNameOrPath) cfgPathToUse = "../../json/" + healthEduConfigNameOrPath;
    $.getJSON(cfgPathToUse, function (cfg) {
        var basicInfoCfg = cfg.basicInfo || { fields: [], fieldMapping: {} };
        var treeData = cfg.projectTree || [];
        var contentFieldName = cfg.contentFieldName || 'treeCheckedContent';
        var contentFieldTitle = cfg.contentFieldTitle || '已选内容';

        __HE_currentContentFieldName = contentFieldName;
        __HE_currentBasicInfoCfg = basicInfoCfg;
        __HE_fullCfg = cfg;

        // render basicInfo fields into .bestlay_table or .grid-context .blue-table (兼容老模板)
        var $grid = $('.bestlay_grid_context .bestlay_table');
        $grid.empty();

        var fields = basicInfoCfg.fields || [];
        for (var i = 0; i < fields.length; i++) {
            var f = fields[i];
            var $row = $('<div class="bestlay_table_row"></div>');
            var $hd = $('<div class="bestlay_table_header_cell"></div>').text(f.label);
            var $cell = $('<div class="bestlay_table_cell"></div>');
            var $formwrap = $('<div class="layui-form"></div>');

            // 如果显式type为select，或type为text但存在 options -> 渲染为 select（向后兼容）
            if (f.type === 'select' || (f.type === 'text' && f.options && f.options.length)) {
                var opts = f.options || [];
                var $sel = $('<select class="layui-input" ></select>').attr('name', f.name).attr('id', f.name).attr('lay-filter', f.name);
                $sel.append($('<option value=""></option>'));
                for (var oi = 0; oi < opts.length; oi++) {
                    var opt = opts[oi];
                    // 支持两种写法：字符串列表或对象 { value: '', label: '' }
                    if (typeof opt === 'string') {
                        $sel.append($('<option></option>').attr('value', opt).text(opt));
                    } else if (typeof opt === 'object') {
                        $sel.append($('<option></option>').attr('value', opt.value).text(opt.label || opt.value));
                    }
                }
                if (f.default && f.default !== 'now') $sel.val(f.default);
                $formwrap.append($sel);
            } else if (f.type === 'text' || f.type === 'datetime') {
                var $inp = $('<input type="text" class="layui-input" />').attr('name', f.name).attr('id', f.name);
                if (f.default && f.default !== 'now') $inp.val(f.default);
                $formwrap.append($inp);
            } else if (f.type === 'checkbox') {
                var $wrap = $('<div class="layui-form"></div>');
                var opts = f.options || [];
                for (var j = 0; j < opts.length; j++) {
                    var opt = opts[j];
                    var $chk = $('<input type="checkbox" lay-skin="primary" />').attr('name', f.name).attr('value', opt).attr('title', opt);
                    $wrap.append($chk);
                }
                $formwrap.append($wrap);
            } else if (f.type === 'textarea') {
                var $ta = $('<textarea class="layui-textarea"></textarea>').attr('name', f.name).attr('id', f.name);
                if (f.default) $ta.text(f.default);
                $formwrap.append($ta);
            } else {
                // fallback: text input
                var $inp2 = $('<input type="text" class="layui-input" />').attr('name', f.name).attr('id', f.name);
                if (f.default && f.default !== 'now') $inp2.val(f.default);
                $formwrap.append($inp2);
            }
            $cell.append($formwrap);
            $row.append($hd).append($cell);
            $grid.append($row);
        }

        // 宣教内容 textarea
        var contentRow = $(
            '<div class="bestlay_table_row"><div class="bestlay_table_header_cell">' + contentFieldTitle + '</div>' +
            '<div class="bestlay_table_cell"><div class="layui-form">' +
            '<textarea id="' + contentFieldName + '" required lay-verify="required" placeholder="请输入' + contentFieldTitle + '" class="layui-textarea" style="min-height:156px;"></textarea>' +
            '</div></div></div>'
        );
        $grid.append(contentRow);

        // add id and _origTitle
        for (var t = 0; t < treeData.length; t++) {
            addUniqueId(treeData[t]);
            (function walkSetOrig(nodes) {
                if (!nodes) return;
                for (var kk = 0; kk < nodes.length; kk++) {
                    var nn = nodes[kk];
                    nn._origTitle = nn._origTitle || nn.title;
                    if (nn.children && nn.children.length) walkSetOrig(nn.children);
                }
            })([treeData[t]]);
        }

        // if onlyShowNodesForEdit then find node matching editContext.treeNodeId
        var treeToRender = treeData;
        if (onlyShowNodesForEdit && editContext && editContext.treeNodeId) {
            var need = [];
            for (var k = 0; k < treeData.length; k++) {
                var fn = findNodeByTitle(treeData[k], editContext.treeNodeId);
                if (fn) {
                    fn.spread = true;
                    var csArr = (editContext.treeCheckedContent || '').split(',');
                    for (var m = 0; m < (fn.children || []).length; m++) {
                        for (var n = 0; n < csArr.length; n++) {
                            if (csArr[n] && (fn.children[m].title === csArr[n] || csArr[n].indexOf(fn.children[m].title) !== -1)) {
                                fn.children[m].checked = true;
                            }
                        }
                    }
                    need.push(fn);
                }
            }
            if (need.length > 0) treeToRender = need;
        }

        __HE_currentTreeData = treeToRender;

        // build mapping placeholder -> fields (改进版)
        __HE_mapPlaceholdersToFields(__HE_currentTreeData, fields);

        // render layui.tree and bind events
        layui.use(['tree', 'form', 'laydate', 'layer'], function () {
            var tree = layui.tree;
            var form = layui.form;
            var laydate = layui.laydate;
            var layer = layui.layer;

            try {
                var renderId = (onlyShowNodesForEdit ? 'treeObject_edit' : 'treeObject');
                __HE_currentTreeRenderId = renderId;
                tree.render({
                    elem: '#bestlay_treeContent_object',
                    data: __HE_currentTreeData,
                    showCheckbox: true,
                    id: renderId,
                    oncheck: __HE_oncheckHandler
                });
            } catch (e) { console.error(e); }

            // datetime fields bind
            for (var fi = 0; fi < fields.length; fi++) {
                var fld = fields[fi];
                if (fld.type === 'datetime') {
                    var initVal = fld.default === 'now' ? formatDateShort(new Date()) : (fld.default || '');
                    if ($('#' + fld.name).length > 0) {
                        try {
                            laydate.render({
                                elem: '#' + fld.name,
                                type: 'datetime',
                                format: 'yyyy-MM-dd HH:mm',
                                trigger: 'click',
                                value: initVal || new Date()
                            });
                            if (initVal && initVal !== 'now') $('#' + fld.name).val(initVal);
                        } catch (e) { }
                    }
                }
            }

            form.render();
            // checkbox defaults
            for (var fi2 = 0; fi2 < fields.length; fi2++) {
                var ff = fields[fi2];
                if (ff.type === 'checkbox' && ff.default && ff.default.length) {
                    var defaults = ff.default;
                    for (var d = 0; d < defaults.length; d++) {
                        $('input[name="' + ff.name + '"][value="' + defaults[d] + '"]').prop('checked', true);
                    }
                }
            }
            form.render('checkbox');

            // bind realtime update for text/textarea/select/checkbox fields to update only their bound nodes
            (function bindRealtime() {
                for (var fidx = 0; fidx < fields.length; fidx++) {
                    (function (fld) {
                        // text/textarea/select - listen to change/input
                        var $el = $('#' + fld.name);
                        if ($el && $el.length) {
                            debugger
                            if (fld.type === 'text' || fld.type === 'textarea' || fld.type === 'datetime') {
                                $el.off('input.__HE').on('input.__HE', function () {
                                    var v = $(this).val() || '';
                                    
                                    __HE_updateNodeTitlesFromField(fld, v);
                                });
                                $el.off('change.__HE').on('change.__HE', function () {
                                    var v2 = $(this).val() || '';
                                    
                                    __HE_updateNodeTitlesFromField(fld, v2);
                                });
                            }
                        }
                        if (fld.type === 'select' || (fld.type === 'text' && fld.options && fld.options.length)) {
                            form.on('select(' + fld.name + ')', function (data) {
                                var v = data.value || '';
                                __HE_updateNodeTitlesFromField(fld, v);
                            });
                        }
                        // checkbox - listen change
                        if (fld.type === 'checkbox') {
                            $('input[name="' + fld.name + '"]').off('change.__HE').on('change.__HE', function () {
                                var v = getCheckBoxSelectValue(fld.name);
                                __HE_updateNodeTitlesFromField(fld, v);
                                // re-render form checkbox state
                                layui.use('form', function () { layui.form.render('checkbox'); });
                            });
                        }
                    })(fields[fidx]);
                }
            })();

            // 重要：渲染完成后，如果字段存在默认值（text/select/checkbox/textarea/datetime），自动触发一次更新到树（使左侧默认替换）
            (function applyDefaultsToTree() {
                for (var di = 0; di < fields.length; di++) {
                    var df = fields[di];
                    var val = '';
                    if (df.type === 'checkbox') {
                        if (df.default && df.default.length) val = (Array.isArray(df.default) ? df.default.join(',') : ('' + df.default));
                        else val = getCheckBoxSelectValue(df.name);
                    } else {
                        var $el = $('#' + df.name);
                        if ($el && $el.length) val = $el.val() || '';
                        else val = df.default || '';
                        if (val === 'now' && df.type === 'datetime') val = formatDateShort(new Date());
                    }
                    if (val && ('' + val).length) {
                        // call update
                        __HE_updateNodeTitlesFromField(df, val);
                    }
                }
            })();

            // clear contentField value as requested (use dynamic name)
            try { $('#' + __HE_currentContentFieldName).val(''); } catch (e) { $('#treeCheckedContent').val(''); }

            if (typeof callback === 'function') callback(basicInfoCfg, treeData, cfg);
        });
    }).fail(function () {
        console.error('无法加载健康宣教 json 配置: ' + healthEduCfgPath);
        if (typeof callback === 'function') callback({ fields: [], fieldMapping: {} }, [], {});
    });
}

// ---------- 新增弹窗入口 ----------
function openAddXuanJiaoFromDynamic(healthEduConfigPathOrName) {
    loadHealthEduConfigAndRender(healthEduConfigPathOrName || healthEduCfgPath, false, null, function (basicInfoCfg, treeData, fullCfg) {
        try { $('#' + __HE_currentContentFieldName).val(''); } catch (e) { $('#treeCheckedContent').val(''); }
        layui.use(['layer', 'form', 'laydate'], function () {
            var layer = layui.layer, form = layui.form;
            layer.open({
                skin: 'bestlay_healthEdu_skin',
                type: 1,
                content: $('#show_div'),
                area: ['1000px', '800px'],
                btn: ['取消', '确定'],
                cancel: function (index, layero) { layer.close(index); location.reload(); },
                yes: function (index, layero) { layer.close(index); location.reload(); },
                btn2: function (index, layero) {
                    handleSaveFromDynamic(basicInfoCfg, treeData, fullCfg, index, false, null);
                    return false;
                }
            });
        });
    });
}

// ---------- 编辑弹窗入口 ----------
function openEditXuanJiaoFromDynamic(healthEduConfigPathOrName, curTr_data) {
    $('#treeCheckedContent').val(curTr_data.cs || '');
    loadHealthEduConfigAndRender(healthEduConfigPathOrName || healthEduCfgPath, true, { treeNodeId: curTr_data.treeNodeId, treeCheckedContent: curTr_data.treeCheckedContent }, function (basicInfoCfg, treeData, fullCfg) {
        // populate dynamic fields using fieldMapping (pageField -> backendField)
        (function populateFieldsFromCurData() {
            var fields = basicInfoCfg.fields || [];
            var mapping = basicInfoCfg.fieldMapping || {};
            for (var fi = 0; fi < fields.length; fi++) {
                var f = fields[fi];
                // backendName from mapping or default to f.name
                var backendName = (mapping && mapping[f.name]) || f.name;
                var val = '';
                if (curTr_data.hasOwnProperty(backendName)) val = curTr_data[backendName];
                else if (curTr_data.hasOwnProperty(backendName.toLowerCase())) val = curTr_data[backendName.toLowerCase()];
                else if (curTr_data.hasOwnProperty(backendName.toUpperCase())) val = curTr_data[backendName.toUpperCase()];
                else val = curTr_data[backendName] || '';

                if (f.type === 'checkbox') {
                    var arr = [];
                    if (typeof val === 'string' && val.length) arr = val.split(',');
                    for (var a = 0; a < arr.length; a++) {
                        var v = arr[a];
                        $('input[name="' + f.name + '"]').each(function () {
                            try { if ($(this).val() === v) $(this).prop('checked', true); } catch (e) { }
                        });
                    }
                } else {
                    var $el = $('#' + f.name);
                    if ($el && $el.length) {
                        var setVal = val || '';
                        if (setVal && typeof setVal === 'string' && setVal.indexOf('T') !== -1) setVal = setVal.replace('T', ' ');
                        $el.val(setVal);
                    }
                }
            }
            try { $('#' + __HE_currentContentFieldName).val(curTr_data.cs || ''); } catch (e) { $('#treeCheckedContent').val(curTr_data.cs || ''); }
            // trigger update of nodes for fields that have values
            for (var fi2 = 0; fi2 < fields.length; fi2++) {
                var fld = fields[fi2];
                var v2 = $('#' + fld.name).length ? $('#' + fld.name).val() : '';
                
                if (v2 && v2.length) __HE_updateNodeTitlesFromField(fld, v2);
            }
            layui.use('form', function () { layui.form.render('checkbox'); });
        })();

        // bind datetime with saved values
        layui.use(['laydate','layer','form'], function () {
            var laydate = layui.laydate, form = layui.form;
            var fields = basicInfoCfg.fields || [];
            for (var i = 0; i < fields.length; i++) {
                var f = fields[i];
                if (f.type === 'datetime' && $('#' + f.name).length > 0) {
                    try {
                        laydate.render({
                            elem: '#' + f.name,
                            type: 'datetime',
                            format: 'yyyy-MM-dd HH:mm',
                            trigger: 'click',
                            value: (curTr_data.date || '').replace('T', ' ')
                        });
                    } catch (e) { }
                }
            }
            form.render();
        });

        layui.use(['layer','form'], function () {
            var layer = layui.layer, form = layui.form;
            layer.open({
                skin: 'bestlay_healthEdu_skin',
                type: 1,
                content: $('#show_div'),
                area: ['1000px', '800px'],
                btn: ['取消', '确定'],
                cancel: function (index, layero) { layer.close(index); location.reload(); },
                yes: function (index, layero) { layer.close(index); location.reload(); },
                btn2: function (index, layero) {
                    handleSaveFromDynamic(basicInfoCfg, treeData, fullCfg, index, true, curTr_data);
                    return false;
                }
            });
        });
    });
}

/* ---------- 新增：按 childId 查找直接父节点（递归） ---------- */
function __HE_findParentById(nodes, childId) {
    if (!nodes) return null;
    for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.children && n.children.length) {
            for (var j = 0; j < n.children.length; j++) {
                if (n.children[j].id === childId) return n;
            }
            var deeper = __HE_findParentById(n.children, childId);
            if (deeper) return deeper;
        }
    }
    return null;
}

// ---------- 保存逻辑：按叶子生成 CustomFormData （支持动态 fieldMapping） ----------
// ---------- 保存逻辑：按“倒数第二级”分组生成 CustomFormData （支持动态 fieldMapping） ----------
// MODIFIED: 将原先对每个叶子生成一条变为按倒数第二级分组生成多条
function handleSaveFromDynamic(basicInfoCfg, treeData, fullCfg, layerIndex, isEdit, curTr_data) {
    var formPatient = null;
    try { formPatient = JSON.parse(sessionStorage.getItem('info')); } catch (e) { formPatient = null; }
    var wg_sex = '未知';
    if (formPatient && formPatient.Sex) { wg_sex = (formPatient.Sex === 1 ? '男' : (formPatient.Sex === 2 ? '女' : wg_sex)); }
    var wg_diagnose = (formPatient && formPatient.Diagenose) ? formPatient.Diagenose : '';
    var wg_adnum = (formPatient && formPatient.InpatientNo) ? formPatient.InpatientNo.replace('Pa;', '') : '';
    var wg_indate = (formPatient && formPatient.InHospatilDate) ? (new Date(formPatient.InHospatilDate).format ? new Date(formPatient.InHospatilDate).format('yyyy/MM/dd HH:mm') : formatDateShort(new Date(formPatient.InHospatilDate))) : formatDateShort(new Date());

    // 1) 获取 checked
    var checked = [];
    try { checked = layui.tree.getChecked(isEdit ? 'treeObject_edit' : 'treeObject') || []; } catch (e) { checked = []; }
    if (!checked || checked.length === 0) {
        layui.layer.msg('请选择需要的项目！', { icon: 2 });
        return;
    }
    // 扁平化为叶子节点列表（node 对象数组）
    var leaves = [];
    function collectLeavesNodesFromChecked(arr) {
        if (!arr || !arr.length) return;
        for (var i = 0; i < arr.length; i++) {
            var n = arr[i];
            if (!n.children || n.children.length === 0) {
                leaves.push(n);
            } else {
                var tmp = GetAllLastChildren(n);
                for (var t = 0; t < tmp.length; t++) leaves.push(tmp[t]);
            }
        }
    }
    collectLeavesNodesFromChecked(checked);

    // 2) 收集页面字段
    var pageValues = {};
    var fields = basicInfoCfg.fields || [];
    for (var fi = 0; fi < fields.length; fi++) {
        var f = fields[fi];
        if (f.type === 'checkbox') pageValues[f.name] = getCheckBoxSelectValue(f.name);
        else {
            var el = $('#' + f.name);
            pageValues[f.name] = el.length > 0 ? el.val() : '';
            if (f.type === 'datetime' && (!pageValues[f.name] || pageValues[f.name] === '') && f.default === 'now') pageValues[f.name] = formatDateShort(new Date());
        }
    }

    // 3) mapping
    var mapping = basicInfoCfg.fieldMapping || {};

    // 4) build wg_jkxjObject
    var wg_jkxjObject = {
        FormID: sessionStorage.getItem('formId'),
        TemplateID: (sessionStorage.getItem('formInfo') ? (JSON.parse(sessionStorage.getItem('formInfo')).Id || '') : ''),
        CustomerId: sessionStorage.getItem('PatientCode'),
        CustomFormData: [],
        IsFormTable: 2,
        OrgCode: (typeof $main !== 'undefined' && $main.OrgIdOrgId ? $main.OrgIdOrgId().OrgCode : ''),
        UserCode: (typeof $main !== 'undefined' && $main.getLocalData ? $main.getLocalData().UserCode : ''),
        UserName: (typeof $main !== 'undefined' && $main.getLocalData ? $main.getLocalData().UserName : '')
    };

    // MODIFIED: 以“倒数第二级”为单位分组
    var groups = {}; // key: parentId (倒数第二级) 或 leaf id fallback => { parentNode:..., titles: [] }
    for (var li = 0; li < leaves.length; li++) {
        var lf = leaves[li];
        // 找直接父节点
        var parent = __HE_findParentById(__HE_currentTreeData, lf.id);
        var groupParent = parent;

        // 向上爬，直到找到一个“其子节点都是叶子”的节点（即倒数第二级）
        // 判断方法：groupParent.children[0] 没有 children 或者 children[0].children.length === 0
        while (groupParent) {
            var children = groupParent.children || [];
            if (!children || children.length === 0) {
                // parent 本身无子节点（极少出现），退回到叶子
                groupParent = null;
                break;
            }
            // 如果 children 中第一个没有再向下 children，说明 groupParent 的子就是叶子 => 找到“倒数第二级”
            var firstChild = children[0];
            if (!firstChild.children || firstChild.children.length === 0) {
                break; // 找到
            } else {
                // 继续向上找 parent 的 parent
                groupParent = __HE_findParentById(__HE_currentTreeData, groupParent.id);
            }
        }

        // 回退策略：如果未找到合适的 groupParent，则将叶子本身作为 group key
        var gid = '';
        if (groupParent && groupParent.id) gid = groupParent.id;
        else gid = 'leaf_' + lf.id;

        if (!groups[gid]) {
            groups[gid] = { parentNode: (groupParent || lf), titles: [] };
        }
        groups[gid].titles.push(lf.title);
    }

    // 为每个组生成一条记录
    var groupIndex = 0;
    for (var gk in groups) {
        if (!groups.hasOwnProperty(gk)) continue;
        var grp = groups[gk];
        var parentNode = grp.parentNode;
        var rec = {
            Name: formPatient ? formPatient.PatientName : '',
            Sex: wg_sex,
            Age: formPatient ? formPatient.Age : '',
            HisBedId: formPatient ? formPatient.BedNo : '',
            InpatientNo: wg_adnum,
            DiagnoseVerdict: wg_diagnose,
            InHospitalDate: wg_indate,
            SysNo: (isEdit && curTr_data ? (curTr_data.SysNo || '') : ''),
	        autograph: $main.getLocalData().UserName,
            OrgCode: (typeof $main !== 'undefined' && $main.OrgIdOrgId ? $main.OrgIdOrgId().OrgCode : '')
        };

        // hzjsxj = 分组的标题（倒数第二级或叶子本身）
        rec.treeNodeId = parentNode.title || '';

        // cs = 以中文分号 '；' 拼接该分组所有子项标题（用户要求）
        rec.treeCheckedContent = (grp.titles || []).join('；');

        // apply mapping: pageField -> backend field
        for (var src in mapping) {
            if (!mapping.hasOwnProperty(src)) continue;
            var target = mapping[src];
            if (!target) continue;
            rec[target] = pageValues[src] || '';
        }
        // fallback common fields
        // if (!rec.date && pageValues['xjShiJian']) rec.date = (pageValues['xjShiJian'] || '').replace(' ', 'T');
        // if (!rec.xjdx && pageValues['QiTaNeiRong']) rec.cq = pageValues['QiTaNeiRong'];
        // if (!rec.cq && pageValues['QiTaNeiRong']) rec.cq = pageValues['QiTaNeiRong'];

        // try {
        //     var ui = (typeof $main !== 'undefined' && $main.getCookie) ? JSON.parse($main.getCookie('UserInfo')) : null;
        //     rec.autograph = ui && ui.UserName ? ui.UserName : '';
        // } catch (e) { rec.autograph = ''; }

        
        if (rec.date) {
                var wg_RecordDate = new Date(rec.date);
                wg_RecordDate.setMinutes(wg_RecordDate.getMinutes() + groupIndex * 2);
                rec.date = wg_RecordDate.format('yyyy-MM-dd HH:mm').replace(" ", "T");
            }
                                           
        wg_jkxjObject.CustomFormData.push(JSON.stringify(rec));
        groupIndex++;
    }

    // 5) call save API
    $ajax.request({
        host: $ajax.DOC_HOST,
        type: 'POST',
        url: '/api/FormTemplate/SaveCustomForm',
        data: wg_jkxjObject,
        callback: function (ret) {
            if (ret && ret.Status == 1) {
                $alert.show({ type: 'success', text: '保存成功', positions: 'center', duration: 1000 });
                try { layui.layer.close(layerIndex); } catch (e) { }
                try { chooseItem(userIndex); } catch (e) { location.reload(); }
            } else {
                $alert.show({ type: 'error', text: '保存失败，请重新保存！', positions: 'center', duration: 3000 });
            }
        }
    });
}