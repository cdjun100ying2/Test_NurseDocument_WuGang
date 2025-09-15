/**
 * 实例化编辑器
 * */
var leipiEditor = UE.getEditor('customFormDesign', {
    //allowDivTransToP: false,//阻止转换div 为p
    toolleipi: true,//是否显示，设计器的 toolbars
    textarea: 'design_content',
    //这里可以选择自己需要的工具按钮名称,此处仅选择如下五个
    toolbars: [[
        'fullscreen',, 'source', '|', 'undo', 'redo', '|', 'bold', 'italic', 'underline', 'fontborder', 'strikethrough', '|', 'forecolor', 'backcolor', 'insertorderedlist', 'insertunorderedlist', '|', 'fontfamily', 'fontsize', '|', 'indent', '|', 'justifyleft', 'justifycenter', 'justifyright', 'justifyjustify', '|', 'horizontal','|', 'inserttable', 'deletetable', 'mergecells', 'splittocells']],
    //focus时自动清空初始化时的内容
    //autoClearinitialContent:true,
    //关闭字数统计
    wordCount: false,
    //关闭elementPath
    elementPathEnabled: false,
    //默认的编辑区域高度
    initialFrameHeight: 300
    //,iframeCssUrl:"/Public/css/bootstrap/css/bootstrap.css" //引入自身 css使编辑器兼容你网站css
    //更多其他参数，请参考ueditor.config.js中的配置项
});

var leipiFormDesign = {
    /*执行控件*/
    exec: function (method) {
        leipiEditor.execCommand(method);
    },
    /*
        Javascript 解析表单
        template 表单设计器里的Html内容
        fields 字段总数
    */
    parse_form: function (template, fields) {
        //正则  radios|checkboxs|select 匹配的边界 |--|  因为当使用 {} 时js报错
        var preg = /(\|-<span(((?!<span).)*leipiplugins=\"(radios|checkboxs|select)\".*?)>(.*?)<\/span>-\||<(img|input|textarea|select).*?(<\/select>|<\/textarea>|\/>))/gi, preg_attr = /(\w+)=\"(.?|.+?)\"/gi, preg_group = /<input.*?\/>/gi;
        if (!fields) fields = 0;

        //var template_parse = template, template_data = new Array(), add_fields = new Object(), checkboxs = 0;
        var template_parse = template, template_data = new Array(), add_fields = new Array(), checkboxs = 0;

        var pno = 0;
        template.replace(preg, function (plugin, p1, p2, p3, p4, p5, p6) {
            var parse_attr = new Array(), attr_arr_all = new Object(), name = '', select_dot = '', is_new = false;
            var p0 = plugin;
            var tag = p6 ? p6 : p4;
            //alert(tag + " \n- t1 - "+p1 +" \n-2- " +p2+" \n-3- " +p3+" \n-4- " +p4+" \n-5- " +p5+" \n-6- " +p6);

            if (tag == 'radios' || tag == 'checkboxs') {
                plugin = p2;
            } else if (tag == 'select') {
                plugin = plugin.replace('|-', '');
                plugin = plugin.replace('-|', '');
            }
            plugin.replace(preg_attr, function (str0, attr, val) {
                if (attr == 'name') {
                    if (val == 'leipiNewField') {
                        is_new = true;
                        fields++;
                        val = 'data_' + fields;
                    }
                    name = val;
                }

                if (tag == 'select' && attr == 'value') {
                    if (!attr_arr_all[attr]) attr_arr_all[attr] = '';
                    attr_arr_all[attr] += select_dot + val;
                    select_dot = ',';
                } else {
                    attr_arr_all[attr] = val;
                }
                var oField = new Object();
                oField[attr] = val;
                parse_attr.push(oField);
            })
            /*alert(JSON.stringify(parse_attr));return;*/
            if (tag == 'checkboxs') /*复选组  多个字段 */ {
                plugin = p0;
                plugin = plugin.replace('|-', '');
                plugin = plugin.replace('-|', '');
                var name = 'checkboxs_' + checkboxs;
                attr_arr_all['parse_name'] = name;
                attr_arr_all['name'] = '';
                attr_arr_all['value'] = '';

                attr_arr_all['content'] = '<span leipiplugins="checkboxs" orgdesc="' + attr_arr_all['orgdesc'] + '" title="' + attr_arr_all['title'] + '">';
                var dot_name = '', dot_value = '';
                p5.replace(preg_group, function (parse_group) {
                    var is_new = false, option = new Object();

                    var wg_dd_score = "";

                    parse_group.replace(preg_attr, function (str0, k, val) {
                        if (k == 'name') {
                            if (val == 'leipiNewField') {
                                is_new = true;
                                fields++;
                                val = 'data_' + fields;
                            }

                            attr_arr_all['name'] += dot_name + val;
                            dot_name = ',';

                        }
                        else if (k == 'value') {
                            attr_arr_all['value'] += dot_value + val;
                            dot_value = ',';

                        }

                        if (k == 'wg_score') {
                            wg_dd_score = 'wg_score="' + val + '"';
                        }

                        option[k] = val;
                    });

                    if (!attr_arr_all['options']) attr_arr_all['options'] = new Array();
                    attr_arr_all['options'].push(option);

                    //if(!option['checked']) option['checked'] = '';
                    var checked = option['checked'] != undefined ? 'checked="checked"' : '';
                    attr_arr_all['content'] += '<input type="checkbox" name="' + option['name'] + '" value="' + option['value'] + '"  ' + checked + ' ' + wg_dd_score + ' />' + option['value'] + '&nbsp;';
                   
                    if (is_new) {
                        var arr = new Object();
                        arr['name'] = option['name'];
                        arr['title'] = option['title'];
                        arr['leipiplugins'] = attr_arr_all['leipiplugins'];
                        attr_arr_all['isnew'] = 1;
                        //add_fields[option['name']] = arr;
                        add_fields.push(arr);

                    }

                });
                attr_arr_all['content'] += '</span>';

                //parse
                template = template.replace(plugin, attr_arr_all['content']);
                template_parse = template_parse.replace(plugin, '{' + name + '}');
                template_parse = template_parse.replace('{| -', '');
                template_parse = template_parse.replace('-|}', '');
                template_data[pno] = attr_arr_all;
                checkboxs++;
                console.log(template_data[pno])

            } else if (name) {
                if (tag == 'radios') /*单选组  一个字段*/ {
                    plugin = p0;
                    plugin = plugin.replace('|-', '');
                    plugin = plugin.replace('-|', '');
                    attr_arr_all['value'] = '';
                    attr_arr_all['content'] = '<span leipiplugins="radios" orgdesc="' + attr_arr_all['orgdesc'] + '" name="' + attr_arr_all['name'] + '" title="' + attr_arr_all['title'] + '">';
                    var dot = '';
                    p5.replace(preg_group, function (parse_group) {
                        var option = new Object();
                        parse_group.replace(preg_attr, function (str0, k, val) {
                            if (k == 'value') {
                                attr_arr_all['value'] += dot + val;
                                dot = ',';
                            }
                            option[k] = val;
                        });
                        option['name'] = attr_arr_all['name'];
                        if (!attr_arr_all['options']) attr_arr_all['options'] = new Array();
                        attr_arr_all['options'].push(option);
                        //if(!option['checked']) option['checked'] = '';
                        var checked = option['checked'] != undefined ? 'checked="checked"' : '';
                        attr_arr_all['content'] += '<input type="radio" name="' + attr_arr_all['name'] + '" value="' + option['value'] + '"  ' + checked + '/>' + option['value'] + '&nbsp;';

                    });
                    attr_arr_all['content'] += '</span>';

                } else {
                    attr_arr_all['content'] = is_new ? plugin.replace(/leipiNewField/, name) : plugin;
                }
                //attr_arr_all['itemid'] = fields;
                //attr_arr_all['tag'] = tag;
                template = template.replace(plugin, attr_arr_all['content']);
                template_parse = template_parse.replace(plugin, '{' + name + '}');
                template_parse = template_parse.replace('{| -', '');
                template_parse = template_parse.replace('-|}', '');
                if (is_new) {
                    var arr = new Object();
                    arr['name'] = name;
                    arr['title'] = attr_arr_all['title'];
                    arr['leipiplugins'] = attr_arr_all['leipiplugins'];
                    attr_arr_all['isnew'] = 1;
                    //add_fields[arr['name']] = arr;
                    add_fields.push(arr);
                }
                template_data[pno] = attr_arr_all;


            }
            pno++;
        })
        var parse_form = new Object({
            'FieldCount': fields,//总字段数
            'Template': template,//完整html
            'Parse': template_parse,//控件替换为{data_1}的html
            'Data': template_data,//控件属性
            'AddFileds': add_fields//新增控件
        });
        return JSON.stringify(parse_form);
    },
    /*type  =  save 保存设计 versions 保存版本  close关闭 */
    fnCheckForm: function (type, ajaxUrl) {
        if (leipiEditor.queryCommandState('source'))
            leipiEditor.execCommand('source');//切换到编辑模式才提交，否则有bug

        if (leipiEditor.hasContents()) {
            leipiEditor.sync();/*同步内容*/
            
            var type_value = '', formid = $("#leipi_formid").val(), fields = $("#fields").val(), formeditor = '';

            if (typeof type !== 'undefined') {
                type_value = type;
            }
            //获取表单设计器里的内容
            formeditor = leipiEditor.getContent();
            //解析表单设计器控件
            var parse_form = this.parse_form(formeditor, fields);

            var data = {
                Type: $('.selectpicker').val(),
                FormID: formid,
                Channel: $('#channel').val(),
                FormCode: $("#TemplateCode").val(),
                FormName: $("#TemplateName").val(),
                FormDesc: $("#TemplateDesc").val(),
                ParseForm: parse_form /*decodeURIComponent(parse_form)*/
            };
            var tips = "";
            if (data.Type == "-1") {
                tips +='请选择分类！\r\n'
            }
            var regex = new RegExp("^[A-Za-z0-9]+$");
            if (!regex.test(data.FormCode.trim())) {
                tips += '请填写有效的模板代码！\r\n';
            }
            if (data.FormName.trim() == "") {
                tips += '请填写模板名称！\r\n';
            }
            if (tips.length > 3) {
                $.messager.alert('提示', tips, 'info');
            } else {
                //异步提交数据
                $Ajax({
                    type: 'POST',
                    url: ajaxUrl,
                    dataType: 'json',
                    data: data,
                    callBack: function (data) {
                        if (data.Status == 1) {
                            alert(data.Message);
                            window.location.href = data.Url;
                        } else {
                            $.messager.alert('提示', data.Message, 'info');
                        }
                    }
                });
            }
            
        } else {
            $.messager.alert('提示', '表单内容不能为空！', 'error');
            return false;
        }
    },
    /*预览表单*/
    fnReview: function () {
        if (leipiEditor.queryCommandState('source'))
            leipiEditor.execCommand('source');/*切换到编辑模式才提交，否则部分浏览器有bug*/

        if (leipiEditor.hasContents()) {
            leipiEditor.sync();       /*同步内容*/

            /*设计form的target 然后提交至一个新的窗口进行预览*/
            document.saveform.target = "mywin";
            window.open('', 'mywin', "menubar=0,toolbar=0,status=0,resizable=1,left=0,top=0,scrollbars=1,width=" + (screen.availWidth - 10) + ",height=" + (screen.availHeight - 50) + "\"");

            document.saveform.action = "/FormTemplate/Preview";
            document.saveform.submit(); //提交表单
        } else {
            alert('表单内容不能为空！');
            return false;
        }
    }
};

// 模板维护相关
var Template = {
    /* 保存模板基础信息*/
    saveBasicInfo: function (curVersion) {
        var _ele = $(this);
        if (curVersion == undefined || curVersion !== 1) {
            $("#TemplateCode").attr("readonly", "readonly")
        }
        
        $('#form-detail').dialog({
            title: "模板基础信息",
            width: 400,
            height: 300,
            resizable: true,
            buttons: [
                {
                    text: '保存',
                    iconCls: 'icon-tick',
                    handler: function () {
                        var basicInfo = $("#form-detail").serializeJson();
                        $("#formCode").val(basicInfo.TemplateCode);
                        $("#formName").val(basicInfo.TemplateName);
                        $("#formDesc").val(basicInfo.TemplateDesc);
                        if (curVersion == undefined || curVersion !== 1) {
                            $("#leipi_formid").val(0);
                            
                        }
                        // commit
                        leipiFormDesign.fnCheckForm('save', '/FormTemplate/Save');

                        $("#form-detail").dialog('close');
                    }
                }, {
                    text: '关闭',
                    iconCls: 'icon-cross',
                    handler: function () {
                        $("#form-detail").dialog('close');
                    }
                }
            ]
        }).dialog('open');//setTitle方法，设置dialog的标题，同title
    },
    aduit: function (id) {
        var id = $("#leipi_formid").val();
        if (id < 1) {
            $.messager.alert('提示', '请先保存再审核', 'info');
            return;
        }

        //异步提交数据
        $Ajax({
            type: 'GET',
            url: "/FormTemplate/Audit/" + id,
            dataType: 'json',
            callBack: function (data) {
                $.messager.alert('提示', data.Message, 'info');
                if (data.Status == 1) {
                    window.location.reload();
                }
            }
        });

    },
    void: function (id) {
        if (id < 1) {
            $.messager.alert('提示', '请先保存再审核', 'info');
            return;
        }
        var status = $("#tmpStatus").val();
        if (status == 2) {
            $.messager.alert('提示', '审核通过不能作废', 'info');
            return;
        }

        //异步提交数据
        $Ajax({
            type: 'GET',
            url: "/FormTemplate/Void/" + id,
            dataType: 'json',
            callBack: function (data) {
                $.messager.alert('提示', data.Message, 'info');
                if (data.Status == 1) {
                    window.location.reload();
                }
            }
        });
    }
}


