//调用示例
//bootstraptabel初始化(可编辑)
// var newCol = col.slice(0);
// newCol.unshift({
// 	Code: "RecordDate",Name: "时间",ParentId: "00000000-0000-0000-0000-000000000000",ShowType: 0 ,width: '100px'
// });
// console.log(newCol);
// $tableEdit.init({
// 	el: '#table',
// 	rowCheck: true,
// 	columns: newCol,
// 	selectVal: selectList,
// 	readOnly: ['byl','RecordDate'],
// 	data: ret.Data,
// 	dbClickModalComfirm: function(field, value, row, $element) {
// 		var wholeData = $('#observationMeasureTable').bootstrapTable('getSelections');
// 		if (wholeData.length < 1)
// 			return [0].templateIntro
// 		var val = wholeData[0].templateIntro;
// 		$tableEdit.modalComfirm($element, val);
// 	}
// });

/**
 * @constructor $tableEdit
 * @param {options} @type {Object} 初始化表格的配置参数
 * @param {options.el} @type {String} 实例化bootstrap-table的dom id或者class
 * @param {options.width} @type {String} table宽度
 * @param {options.rowCheck} @type {boolean} 是否显示单元行的checkbox
 * @param {options.columns} @type {Array} 表头所需的配置数组
 * @param {options.selectVal} @type {Object} 下拉菜单所需的配置,field为属性名,值为该field的下拉菜单数据
 * @param {options.readOnly} @type {Array} 禁止编辑的单元格的field集合的数组
 * @param {options.rowspan} @type {Number} 表头行高所占的比例,1为基础值.倍数递增
 * @param {options.resizable} @type {boolean} 表格是否可以拖动列
 * @param {options.nodata} @type {String} 空数据提示
 * @param options.data @type {Array} 渲染表格的数据源
 * @callback options.dbClickModalComfirm @type {Function} 双击单元格出发的事件回调
 * @callback options.afterOnBlur @type {Function} 编辑框获取焦点时触发
 * @callback options.afterClickCell @type {Function} 点击表格的回调函数
 * @function init 初始化方法
 * @function setColumnData @returns {Array} 返回表格所需的columns配置数据
 * @function getFieldFilter 获取数据中各个组件类型,并在全局把各个类型的field集合数组储存起来
 */

(function (w) {
    //绑定事件
    var modalEvents;
    var cellSelectEvent;
    var cellCheckEvent;
    var cellModalEvent;

    m = {};

    m.init = function (options) {
        //table上次编辑的数据
        this.lastEditFrom = {};

        this.options = {};
        //默认配置
        this.options.rowspan = 2;
        this.options['el'] = '#table';
        this.options.appendCol = [];
        this.options.prependCol = [];
        this.options.resizable = false;
        this.options.nodata = '';
        this.options.tableHeight = '';
        this.options.checkval = [{
            field: 'Pulse',
            maxValue: 300,
            alert: '脉搏必须小于300',
            chinesealert: "请输入正确的脉搏数字！"
        },
        {
            field: 'Breath',
            maxValue: 120,
            alert: '呼吸必须小于120',
            chinesealert: "请输入正确的呼吸数字！"
        },
        {
            field: 'HeartRate',
            maxValue: 300,
            alert: '心率必须小于300',
            chinesealert: "请输入正确的心率数字！"
        },
        // {
        // 	field: 'BackPropagation',
        // 	maxValue: 300,
        // 	alert: '血压必须小于300',
        // 	chinesealert: "请输入正确的血压！"
        // },
        {
            field: 'Temperature',
            maxValue: 43,
            alert: '体温必须小于43度',
            chinesealert: "请输入正确的体温数字！"
        }
        ];
        for (var i in options) {
            this.options[i] = options[i];
        }

        this.$table = $(this.options['el']);

        //table数据中有三种基本组件的field的数组
        this.selectField = [];
        this.checkBoxField = [];
        this.modalField = [];
        //this.modalField.push('RecordDate');

        var _this = this;
        this.getFieldFilter(this.options.columns, function () {
            if (_this.options.columns.length > 0) {
                _this.tableInit();
            } else {
                this.$table.addClass('hide');
                this.$table.parent().append('<p class="text-center text-gray" style="margin-top:60px;">' + _this.options.nodata +
                    '</p>');
            }
        });
    }

    m.setColumnData = function (data) {
        var _this = this;
        //表头数据,作为表格初始化的表格配置项
        var columnsAll = [];

        //数据父子关系,通过遍历此数组,获取表格渲染所需的title,field,showType等等字段.
        var parentData = [];
        var childData = [];

        //父表头(从原始数据中取到有父表头的数据再重新组装成新的父表头)
        var parentCol = [];
        //子表头(接口返回需要表格展示的原始数据,具有formater方法和event事件监听,渲染不同showType下的组件)
        var childCol = [];

        //不需要拆分表头列的数据
        data.forEach(function (item) {
            if (item.ParentId === '00000000-0000-0000-0000-000000000000') {
                parentData.push(item);
                _this.options.rowspan = 1;
            }
        });

        //需要拆分表头列的数据
        data.forEach(function (item) {
            if (item.ParentId !== '00000000-0000-0000-0000-000000000000') {
                childData.push(item);
                _this.options.rowspan = 2;
            }
        });

        //循环子数据,得到子表头配置项
        var columns = [];

        parentData.forEach(function (item) {

            //获取该类下是否有子级
            var childrenArr = $.grep(data,function(e){
                return e.ParentId == item.ObjectId && item.ObjectId != '00000000-0000-0000-0000-000000000000';
            })

            var rowSpanSum = 1;
            var colspanSum = 1;
            
            if(childData != null && childData.length > 0){
                rowSpanSum = 2;
            }

            if(childrenArr != null && childrenArr.length > 0){
                colspanSum = childrenArr.length;
                rowSpanSum = 1;
            }

            if(item.Code == "Observation" && item.ShowType == 3){
                columns.push({
                    field: item.Code,
                    title: item.Name,
                    valign: "middle",
                    align: "left",
                    // colspan: 1,
                    // rowspan: _this.options.rowspan,
                    colspan:colspanSum,
                    rowspan:rowSpanSum,
                    width: item.Width + 'px',
                    // width: '8%',
                    formatter: cellTextAreaByObservation,
                    showType: item.ShowType
                })
            }
            else if (item.ShowType === 1) {
                //select组件
                columns.push({
                    field: item.Code,
                    title: item.Name,
                    valign: "middle",
                    align: "center",
                    // colspan: 1,
                    // rowspan: _this.options.rowspan,
                    colspan:colspanSum,
                    rowspan:rowSpanSum,
                    width: item.Width + 'px',
                    // width: '8%',
                    formatter: cellSelect,
                    events: cellSelectEvent,
                    showType: item.ShowType
                })
            } else if (item.ShowType === 2) {
                //checkbox
                columns.push({
                    field: item.Code,
                    title: item.Name,
                    valign: "middle",
                    align: "center",
                    // colspan: 1,
                    // rowspan: _this.options.rowspan,
                    colspan:colspanSum,
                    rowspan:rowSpanSum,
                    width: item.Width + 'px',
                    // width: '8%',
                    formatter: cellCheck,
                    events: cellCheckEvent,
                    showType: item.ShowType
                })
            } else if (item.ShowType >= 3 && item.ShowType <= 5) {
                //textArea + 弹出的modal选择信息
                columns.push({
                    field: item.Code,
                    title: item.Name,
                    valign: "middle",
                    align: "center",
                    // colspan: 1,
                    // rowspan: _this.options.rowspan,
                    colspan:colspanSum,
                    rowspan:rowSpanSum,
                    width: item.Width + 'px',
                    // width: '8%',
                    formatter: cellTextArea,
                    showType: item.ShowType
                })
            } else {
                //行内编辑
                columns.push({
                    field: item.Code,
                    title: item.Name,
                    valign: "middle",
                    align: "center",
                    // colspan: 1,
                    // rowspan: _this.options.rowspan,
                    colspan:colspanSum,
                    rowspan:rowSpanSum,
                    width: item.Width + 'px',
                    // width: '8%',
                    formatter: cellEditable,
                    showType: item.ShowType
                })
            }
        });

        console.log(JSON.stringify(columns));

        /**
         * 组装需要拆分子表头的父表头
         */
        if (childData.length > 0) {
            //元素为ParentId的数组
            var hash = [];
            childData.forEach(function (item) {
                hash.push(item.ParentId);
            });

            //把hash数组去重,得到temp数组
            var temp = [];
            hash.forEach(function (item) {
                if (temp.indexOf(item) === -1) {
                    temp.push(item);
                }
            });

            //遍历去重后的数组
            var newChildData = [];
            temp.forEach(function (item) {
                //相同ParenId的个数
                var itemNum = 0;
                //相同parentId的对象
                var thisItem = {};
                childData.forEach(function (e) {
                    if (item === e.ParentId) {
                        //当temp数组里面的ParentId等于childdata里面的时候,itemnum依次递增
                        itemNum++;
                        if ($.isEmptyObject(thisItem)) {
                            thisItem = e
                        }
                    }
                });
                //渲染父级表头,在它下面有多少个子节点,那么这个格子的宽度就是多少倍 colspan代表单元列的倍数
                newChildData.unshift({
                    field: thisItem.Code,
                    title: thisItem['Notes'],
                    valign: "middle",
                    align: "center",
                    colspan: itemNum,
                    rowspan: 1,
                    width: Number(itemNum) * Number(thisItem.Width) + 'px',
                    // width: '16%'
                });
                // console.log(itemNum);
                // console.log(thisItem);
            });
            var parentCols = [];
            for (let i = 0; i < columns.length; i++) {
                var newChildDatas = newChildData.filter(x => x.title == columns[i].title)
                if (newChildDatas != undefined && newChildDatas.length > 0) {
                    parentCols = parentCols.concat(newChildDatas);
                }
                else {
                    parentCols.push(columns[i])
                }
            }
            parentCol = parentCols;
            //parentCol = columns.concat(newChildData);

            //循环子数据,得到子表头配置项
            var columnsChild = [];
            childData.forEach(function (item) {
                if (item.ShowType === 1) {
                    //select组件
                    columnsChild.push({
                        field: item.Code,
                        title: item.Name,
                        valign: "middle",
                        align: "center",
                        colspan: 1,
                        rowspan: 1,
                        width: item.Width + 'px',
                        // width: '8%',
                        formatter: cellSelect,
                        events: cellSelectEvent
                    })
                } else if (item.ShowType === 2) {
                    //checkbox
                    columnsChild.push({
                        field: item.Code,
                        title: item.Name,
                        valign: "middle",
                        align: "center",
                        colspan: 1,
                        rowspan: 1,
                        width: item.Width + 'px',
                        // width: '8%',
                        formatter: cellCheck,
                        events: cellCheckEvent
                    })
                } else if (item.ShowType >= 3 && item.ShowType <= 5) {
                    //textArea + 弹出的modal选择信息
                    columnsChild.push({
                        field: item.Code,
                        title: item.Name,
                        valign: "middle",
                        align: "center",
                        colspan: 1,
                        // rowspan: _this.options.rowspan,
                        rowspan:1,
                        width: item.Width + 'px',
                        // width: '8%',
                        formatter: cellTextArea,
                    })
                } else {
                    //行内编辑
                    columnsChild.push({
                        field: item.Code,
                        title: item.Name,
                        valign: "middle",
                        align: "center",
                        colspan: 1,
                        rowspan: 1,
                        width: item.Width + 'px',
                        // width: '8%',
                        formatter: cellEditable,
                    })
                }
            });

            childCol = columnsChild.slice(0);
        }

        //判断表格是否含有二级表头
        if (childCol.length > 0) {
            columnsAll.push(parentCol);
            columnsAll.push(childCol);
        } else {
            columnsAll = columns.slice(0);
        }

        if (this.options.appendCol.length > 0) {
            if (childCol.length > 0) {
                this.options.appendCol.forEach(function (item) {
                    item['rowspan'] = 2;
                });
                columnsAll[0] = columnsAll[0].concat(this.options.appendCol);
            } else {
                columnsAll = columnsAll.concat(this.options.appendCol);
            }
        }

        if (this.options.prependCol && this.options.prependCol.length > 0) {
            if (childCol.length > 0) {
                this.options.prependCol.forEach(function (item) {
                    item['rowspan'] = 2;
                });
                columnsAll[0] = this.options.prependCol.concat(columnsAll[0]);
            } else {
                columnsAll = this.options.prependCol.concat(columnsAll);
            }
        }

        if (this.options.rowCheck) {
            if (childCol.length > 0) {
                columnsAll[0].unshift({
                    checkbox: true,
                    valign: "middle",
                    align: "center",
                    colspan: 1,
                    rowspan: _this.options.rowspan,
                    width: '50px'
                });
            } else {
                columnsAll.unshift({
                    checkbox: true,
                    valign: "middle",
                    align: "center",
                    colspan: 1,
                    rowspan: _this.options.rowspan,
                    width: '50px'
                });
            }
        }

        m.tableColumns = columns;
        return columnsAll;
    }

    /**
     * 获取数据中各个组件类型
     * @param {data} Array 
     */
    m.getFieldFilter = function (data, func) {
        var _this = this;
        data.forEach(function (item) {
            switch (item.ShowType) {
                case 1:
                    _this.selectField.push(item.Code);
                    break;
                case 2:
                    _this.checkBoxField.push(item.Code);
                    break;
                case 3:
                    _this.modalField.push(item.Code);
                    break;
                case 4:
                    _this.modalField.push(item.Code);
                    break;
                case 5:
                    _this.modalField.push(item.Code);
                    break;
            }
        });
        typeof func === 'function' && func();
    }
    m._rowIndex = 0

    m.tableInit = function () {
        var _this = this;

        this.tableEvent();

        this.$table.bootstrapTable("destroy");
        this.$table.bootstrapTable({
            columns: this.setColumnData(this.options.columns),
            data: this.options.data,
            height: this.options.tableHeight, //this.options.tableHeight
            striped: true, //是否显示行间隔色
            cache: false, //是否使用缓存，默认为true，所以一般情况下需要设置一下这个属性（*）
            pagination: false, //是否显示分页（*）
            sortable: false, //是否启用排序
            sortOrder: "asc", //排序方式
            sidePagination: "client", //分页方式：client客户端分页，server服务端分页（*）
            pageNumber: 1, //初始化加载第一页，默认第一页
            pageSize: 10, //每页的记录行数（*）
            pageList: [10, 25, 50, 100], //可供选择的每页的行数（*）
            search: false, //是否显示表格搜索，此搜索是客户端搜索，不会进服务端，所以，个人感觉意义不大
            strictSearch: true,
            // height: 20,
            showColumns: false, //是否显示所有的列
            showRefresh: false, //是否显示刷新按钮
            clickToSelect: false, //是否启用点击选中行
            uniqueId: "ExecuteCode", //每一行的唯一标识，一般为主键列
            showToggle: false, //是否显示详细视图和列表视图的切换按钮
            cardView: false, //是否显示详细视图
            detailView: false, //是否显示父子表
            onClickCell: function (field, value, row, $element) {
                var isAuthEdit = false;
                for (var i = 0; i < headNurseListData.length; i++) {
                    if (headNurseListData[i]["UserName"] == $main.getLocalData().UserName) {
                        isAuthEdit = true;
                        break;
                    }
                }


                //小结/总结    审核(护士长可修改)
                // if (row.IsStatistic && row.InUserName && row.InUserName.length > 0 && row.InUserName != $main.getLocalData().UserName&& !isAuthEdit) {
                // $alert.show({
                // type: "error",
                // text: "小结/总结已审核，不能再次修改！！！",
                // positions: "center",
                // duration: 2000
                // });
                // return;
                // }
                if (!row.IsStatistic && row.InUserName != "" && row.InUserName != $main.getLocalData().UserName && !isAuthEdit && field != "Photo") {
                    $alert.show({
                        type: "error",
                        text: "不能编辑非本人录入的数据！",
                        positions: "center",
                        duration: 2000
                    });
                    return;
                }
				

                // if (field == "Photo") {
                //     if (photocode == "") {
                //         $alert.show({
                //             type: "error",
                //             text: "请点击【保存】按钮保存数据，再插入Key，刷新该页面进行Key登录后再点击该签名框进行签名！",
                //             positions: "center",
                //             duration: 6000
                //         });
                //         return;
                //     }
                //     var cur_n_si = localStorage.getItem("NurseSingImage");
                //      if (cur_n_si != undefined && cur_n_si != "") {
                //          photocode = cur_n_si;
                //          if (value == null || value == "" || value == "data:image/png;base64,") {
                //              $element.find("img").attr("src", photocode);
                //              $element.find("span").html(photocode);
                //          } else {
                //              if (confirm("您已点击签名标签，是否取消该签名？")) {
                //                  debugger
                //                  $element.find("img").attr("src", "");
                //                  $element.find("span").html("");
                //              }
                //          }
                //      }
                    
                // }

                //快捷键
                unFocusTd(m.lastEditFrom.$element);
                focusTd($element);

                event.stopPropagation();
                event.preventDefault();

                _this.keyWordEvent(field, $element);
                var selectField = _this.selectField;
                if (selectField.indexOf(field) > -1) {
                    //下拉选择器
                    _this.getSelectFrom(field, value, row, $element);
                    typeof _this.options.afterClickCell === 'function' && _this.options.afterClickCell(field, value, row,
                        $element);
                } else {
                    if (field === 'InUserName') {
						//专门针对不可编辑的表格,又需要点击作其他操作的情景
						typeof _this.options.afterClickCell === 'function' && _this.options.beforeClickEditCell(field, value, row,$element);
					} else if (field === 'RecordDate') {
                        //针对时间单独处理
                        typeof _this.options.afterClickCell === 'function' && _this.options.RecordDateClickEditCell(field, value, row, $element);
                    } else {
                        //行内编辑
                        _this.getEditForm(field, value, row, $element, function () {
                            //form表单显示隐藏
                            _this.formValiable(field, value, row, $element);
                        });
                    }
                }

                // $.ajax({
                //     url: "http://192.168.14.65:8092/api/FormIdentification/GetIdcationNameByCode",
                //     type: "GET",
                //     data: { patientCode: onePatient.PatientCode, orgCode: $main.OrgIdOrgId().OrgCode },
                //     contentType: "application/json",
                //     dataType: "json",
                //     success: function (ret) {
                //         var JsonData = ret.Data;
                //         var Isfalse = false;
                //         for (var k = 0; k < JsonData.length; k++) {
                //             if (JsonData[k].TableCode == "dbo.NurseRecords" && JsonData[k].Status == "已归档") {
                //                 Isfalse = true;
                //             }
                //         }
                //         if (Isfalse) {
                //             $alert.show({
                //                 type: "error",
                //                 text: "已归档不可编辑！",
                //                 positions: "center",
                //                 duration: 2000
                //             });
                //             return;
                //         }
                //     }
                // })
            },
            onDblClickCell: function (field, value, row, $element) {
                var isAuthEdit = false;
                for (var i = 0; i < headNurseListData.length; i++) {
                    if (headNurseListData[i]["UserName"] == $main.getLocalData().UserName) {
                        isAuthEdit = true;
                        break;
                    }
                }

                if (row.InUserName != "" && row.InUserName != $main.getLocalData().UserName && !isAuthEdit && field != "Photo") {
                    $alert.show({
                        type: "error",
                        text: "不能编辑非本人录入的数据！",
                        positions: "center",
                        duration: 2000
                    });
                    return;
                }
                event.stopPropagation();
                event.preventDefault();

                var modalField = _this.modalField;

                if (modalField.indexOf(field) > -1) {
                    typeof _this.options.dbClickModalComfirm === 'function' && _this.options.dbClickModalComfirm(field, value,
                        row, $element);
                }

                // $.ajax({
                //     url: "http://192.168.14.65:8092/api/FormIdentification/GetIdcationNameByCode",
                //     type: "GET",
                //     data: { patientCode: onePatient.PatientCode, orgCode: $main.OrgIdOrgId().OrgCode },
                //     contentType: "application/json",
                //     dataType: "json",
                //     success: function (ret) {
                //         var JsonData = ret.Data;
                //         var Isfalse = false;
                //         for (var k = 0; k < JsonData.length; k++) {
                //             if (JsonData[k].TableCode == "dbo.NurseRecords" && JsonData[k].Status == "已归档") {
                //                 Isfalse = true;
                //                 return;
                //             }
                //         }
                //         if (Isfalse) {
                //             $alert.show({
                //                 type: "error",
                //                 text: "已归档不可编辑！",
                //                 positions: "center",
                //                 duration: 2000
                //             });
                //             return;
                //         }
                //     }
                // })
            },
        });
        //表格可拖动
        if (_this.options.resizable === true) {
            $("table").colResizable();
            _this.options.height = 0;
        }
        // _this.keyWordEvent();
    }

    /**
     * 	行内编辑
     */

    m.getEditForm = function (field, value, row, $element, func) {

        // if (field == "Photo") {
        //    value = $element.find("span").html();
        // }

        this.updateRowData();
        this.lastEditFrom = {
            field,
            value,
            row,
            $element
        };
        typeof func === 'function' && func();
    }

    m.updateRowData = function () {

        if (!$.isEmptyObject(this.lastEditFrom)) {
            var thisVal = this.lastEditFrom.$element.find('.cell-form').html();
            var fieldType = this.tableColumns.find(x => x.field == this.lastEditFrom.field);
            //showType = 1 下拉框
            if (fieldType && fieldType.showType == 1) {
                thisVal = this.lastEditFrom.$element.find('.cell-select-text').html();
            }
            var $thisText = this.lastEditFrom.$element.find('.cell-text');
            var thisField = this.lastEditFrom.field;
            var thisRow = this.lastEditFrom.row;
            var rowIndex = this.options.data.indexOf(this.lastEditFrom.row);

            $thisText.html(thisVal);

            if (this.lastEditFrom.field === 'RecordDate') {
                thisVal = thisVal.split('<br>').join(" ");
            }

            this.options.data[rowIndex][thisField] = thisVal;

            typeof this.options.afterOnBlur === 'function' && this.options.afterOnBlur(this.lastEditFrom, rowIndex);
            unFocusTd(this.lastEditFrom.$element);
            this.lastEditFrom = {};
        }
    }

    m.formValiable = function (field, value, row, $element) {

        this.onblurFormAll();
        var $form = $element.find('.cell-form');
        var $text = $element.find('.cell-text');
        $form.removeClass('hide');
        $text.addClass('hide');
        if ($form.val() === '-') {
            $form.val('');
        }
        $form.focus();
        //获取焦点后进行全选
        var index = $element.parent().attr('data-index');
        var text = document.getElementById(`cell-${field}-${index}`);
        if (text) {
            var selection = window.getSelection();
            var range = document.createRange();
            range.selectNodeContents(text);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    /**
     * 校验表格输入的值是否有效
     */
    m.checkCellVal = function (field, val) {
        var thisStatus;
        if (field === "Breath") {
            if (val != "") {	//呼吸
                var rVal = parseFloat(val);
                thisStatus = !verifyR(rVal);
            }
        }

        if (field === "Temperature") {
            if (val != "") {	//体温
                var rVal = parseFloat(val);
                thisStatus = !verifyT(rVal);
            }
        }

        if (field === "Pulse") {
            if (val != "") {	//脉搏
                var rVal = parseFloat(val);
                thisStatus = !verifyP(rVal);
            }
        }

        if (field === "HeartRate") {
            if (val != "") {	//心率
                var rVal = parseFloat(val);
                thisStatus = !verifyXL(rVal);
            }
        }

        if (field === "BackPropagation") {
            if (val != "") {	//血压
                thisStatus = !verifyXueYa(val);
            }
        }

        if (field === "xybhd") {
            if (val != "") {	//血氧饱和度
                var rVal = parseFloat(val);
                thisStatus = !verifyXueYang(rVal);
            }
        }
        //this.options.checkval.forEach(function(item) {
        //	if (item.field === field && item.maxValue < Number(val)) {
        //		$alert.show({
        //			type: "error",
        //			text: item.alert,
        //			positions: "center",
        //			duration: 3000
        //		});
        //		thisStatus = true;
        //	} else if (item.field === field && isNaN(val)) {
        //		$alert.show({
        //			type: "error",
        //			text: item.chinesealert,
        //			positions: "center",
        //			duration: 3000
        //		});
        //		thisStatus = true;
        //	}
        //});
        return thisStatus;
    }

    /**
     * 行内选择器
     */
    m.getSelectFrom = function (field, value, row, $element) {
        this.onblurFormAll();
        this.updateRowData();
        this.visibleSelect($element, 'show', field);
        //快捷键
        this.lastEditFrom = {
            field,
            value,
            row,
            $element,
        };
    }

    /**
     * 双击弹出模态框
     */
    m.dbClickModal = function (field, value, row, $element, func) {
        $.get('./modal-observation-measure.html', {}, function (ret) {
            var modalOpt = {
                type: 'normal',
                session: 'text',
                title: '多选',
                content: ret,
                toggleModal: false
            };
            $modal.init(modalOpt, function (obj) {
                if (obj.type === 'comfirm') {
                    $modal.toggle();
                    func();
                }
            });
        });
    }

    /**
     * 点击模态框的确定按钮,给单元格赋值
     */
    m.modalComfirm = function (field, value, row, $element, val) {
        var $text = $element.find('.cell-text');
        var $form = $element.find('.cell-form');
        $text.html(val);
        $form.html(val);
        this.lastEditFrom = {
            field,
            val,
            row,
            $element
        };
        this.updateRowData();
        //快捷键 选择后回到当前焦点
        var $form = $element.find('.cell-form');
        $form.click();
    }

    //select组件点击的显示隐藏
    m.visibleSelect = function ($element, type, field) {
        var $modal = $element.find('.cell-select-modal');
        if (type === 'show') {
            $modal.removeClass('hide');
        } else if (type === 'hide') {
            $modal.addClass('hide');
        }
    }


    /**
     * 隐藏所有table的form编辑框和select组件
     */
    m.onblurFormAll = function () {
        //隐藏所有显示的form框
        var $formAll = this.$table.find('.cell-form');
        var $textAll = this.$table.find('.cell-text');
        $formAll.addClass('hide');
        $textAll.removeClass('hide');

        //隐藏所有显示的select组件
        var $select = this.$table.find('.cell-select-modal');
        $select.addClass('hide');

        //禁止后退键 作用于Firefox、Opera
        document.onkeypress = banBackSpace;
        //禁止后退键  作用于IE、Chrome
        document.onkeydown = banBackSpace;
    }
    //快捷键注释
    //$('body').click(function() {
    //	if (!$.isEmptyObject($tableEdit.lastEditFrom)) {
    //		m.onblurFormAll();
    //		m.updateRowData();
    //	}
    //});


    /**
     * **********************************************************************************************
     * **********************************************************************************************
     * events事件
     */
    m.tableEvent = function () {
        var _this = this;
        cellSelectEvent = {
            'click .cell-select-item': function ($element, val, row, index) {
                event.stopPropagation();
                event.preventDefault();
                var wrapper = $element.target.parentNode.parentNode;
                _this.visibleSelect($(wrapper), 'hide');

                // console.log($element.target.innerHTML);
                var val = $($element.target).attr('data-type');
                var $text = $(wrapper).find('.cell-select-text');
                var field = $(wrapper).find('.cell-select-text').attr('data-type');
                $text.html(val);
                _this.options.data[index][field] = val;
                console.log(_this.options.data[index]);
            }
        }
        cellCheckEvent = {
            'click .iconfont': function ($element, val, row, index) {
                event.stopPropagation();
                event.preventDefault();
                var $tag = $($element.currentTarget);
                var hasCls = $tag.hasClass('iconfuxuankuang-');
                var field = $tag.attr('data-type');
                if (!hasCls) {
                    $tag.addClass('iconfuxuankuang-');
                    $tag.removeClass('iconfuxuankuang-1');
                    _this.options.data[index][field] = true;
                } else {
                    $tag.addClass('iconfuxuankuang-1');
                    $tag.removeClass('iconfuxuankuang-');
                    _this.options.data[index][field] = false;
                }
            }
        }
    }

    m.keyWordEvent = function () {
        document.onkeydown = function (e) {
            var currKey = 0,
                e = e || event;
            currKey = e.keyCode || e.which || e.charCode; //支持IE、FF 
            console.log(currKey);
            if (currKey === 13 || currKey === 32) {
                window.event.returnValue = false;
            }
            if (currKey === 8) {
                banBackSpace(e);
            }
        };
    }

    /**
     * **********************************************************************************************
     * **********************************************************************************************
     * formmater方法
     */

    /**
     * 	行内编辑
     */
    function cellEditable(val, row, index, field) {
        if (field != "Photo") {
            if ($tableEdit.options.readOnly.indexOf(field) > -1) {
                var val = val || '';
                return '<span class="cell-' + field + '">' + val + '</span>';
            } else {
                var val = val || '';
                var text = '<span class="cell-text">' + val + '</span>';
                var form = '<div contenteditable="true" type="text" class="cell-form hide">' + val + '</div>';
                var html = text + form;
                return html;
            }

        } 
        // else {
        //     if (field == "Photo") {
        //         var val = val || '';
        //         // if (val == "" || val == "data:image/png;base64,") {
        //         //     var cur_n_si = localStorage.getItem("NurseSingImage");
        //         //     if (cur_n_si != undefined && cur_n_si != "") {
        //         //         val = cur_n_si;
        //         //     } 
        //         // }
        //         return '<span style="opacity:0;" class="cell-' + field + '">' + val + '</span><img src="' + val + '" style="position:absolute;left:0;top:0;">';
        //     }
        // }

    }

    /**
     * 	行内textArea + 双击modal
     */
    function cellTextArea(val, row, index, field) {
        if (field === 'RecordDate') {
            var dataStr = val.split(" ").join('</br>');
            var text = '<span class="cell-text">' + dataStr + '</span>';
            var form = '<div contenteditable="true" type="text" class="cell-form hide">' + dataStr + '</div>';
            var html = text + form;
            return html;
        } else {
            var val = val || '';
            var text = '<span class="cell-text cell-textArea">' + val + '</span>';
            // var form = '<textarea class="cell-formArea hide" style="width:100%; text-align:left;" type="text">' + val + '</textarea>';
            var form = '<div contenteditable="true" type="text" class="cell-form cell-formArea hide">' + val + '</div>';
            var html = text + form;
            return html;
        }
    }

    /**
     * 	行内textArea + 双击modal 【病情观察及措施空2格】
     **/
    function cellTextAreaByObservation(val, row, index, field) {
        if (field === 'RecordDate') {
            var dataStr = val.split(" ").join('</br>');
            var text = '<span class="cell-text">' + dataStr + '</span>';
            var form = '<div contenteditable="true" type="text" class="cell-form hide">' + dataStr + '</div>';
            var html = text + form;
            return html;
        } else {
            var val = val || '';
            // var text = '<span class="cell-text cell-textArea" style="text-indent:2em;">' + val + '</span>';
            var text = '<span class="cell-text cell-textArea">' + val + '</span>';
            // var form = '<textarea class="cell-formArea hide" style="width:100%; text-align:left;" type="text">' + val + '</textarea>';
            var form = '<div contenteditable="true" type="text" class="cell-form cell-formArea hide">' + val + '</div>';
            var html = text + form;
            return html;
        }
    }

    //时间控件
    function recordDateEdit(val, row, index, field) {
        if (field === 'RecordDate') {
            var dataStr = val;//val.split(" ").join('</br>');
            var text = '<span class="cell-text  hide">' + dataStr + '</span>';
            var form = '<div contenteditable="true" type="text" class="cell-form hide">' + dataStr + '</div>';
            var date = `<input type="text" class="layui-input date-model" id="${field + index}" placeholder="记录时间" value="${dataStr}">`;
            var html = date;
            return html;
        }
    }

    /**
     * 行内选择器
     */
    function cellSelect(val, row, index, field) {
        var selectArr = $tableEdit.options.selectVal[field];
        var val = val || '';
        var text = '<span class="cell-select-text" data-type="' + field + '">' + val + '</span>';

        var liHtml = '<li class="cell-select-item" data-type="">(空)</li>';
        if (selectArr instanceof Array && selectArr.length > 0) {
            selectArr.forEach(function (item) {
                liHtml += '<li class="cell-select-item" data-type="' + item.value + '">' + item.text + '</li>';
            });
        }

        var form = '<ul class="cell-select-modal hide">' + liHtml + '<ul>';

        var html = text + form;

        return html;
    }

    /**
     * 行内checkbox
     */
    function cellCheck(val, row, index, field) {
        var html = '';
        if (val === true) {
            html = '<span class="iconfont iconfuxuankuang-" data-type="' + field + '" style="font-size:18px;"></span>';
        } else {
            html = '<span class="iconfont iconfuxuankuang-1" data-type="' + field + '" style="font-size:18px;"></span>';
        }
        return html;
    }

    /**
     * 行内checkbox
     */
    function cellModal(val, row, index, field) {
        var html = '';
        html = '<span class="check-modal" data-type="' + field + '">' + val + '</span>';
        return html;
    }

    /**
     * 动态渲染的select菜单点击事件
     */
    function selectMenuItem($element, val, row, index, i, func) {
        event.stopPropagation();
        event.preventDefault();

        var $wrapper = $($element.parentNode.parentNode);
        $tableEdit.visibleSelect($wrapper, 'hide');

        // console.log($element.target.innerHTML);
        var val = $($element).attr('data-type');
        var $text = $wrapper.find('.cell-select-text');
        var field = $wrapper.find('.cell-select-text').attr('data-type');
        $text.html(val);
        $tableEdit.options.data[index][field] = val;

        var $tdWrapper = $wrapper.parent();
        typeof func === 'function' && func($tdWrapper, i);
    }

    /*心率值范围验证提醒*/
    function verifyXL(xlVal) {
        if (isNaN(xlVal) || xlVal < 0 || xlVal > 280) {
            if (!confirm("脉搏的正常值范围为0-280，确定使用当前值：" + xlVal)) {
                return false;
            }
        }
        return true;
    }

    /*血压值范围验证提醒*/
    function verifyXueYa(bpVal) {
        if (bpVal.indexOf("/") != -1) {
            var bpValArray = bpVal.split('/');
            if (isNaN(bpValArray[0]) || bpValArray[0] < 0 || bpValArray[0] > 300 || isNaN(bpValArray[1]) || bpValArray[1] < 0 || bpValArray[1] > 300) {
                if (!confirm("血压的正常值范围为0/0-300/300，确定使用当前值：" + bpVal)) {
                    return false;
                }
            }
        }
        //else {
        //alert("不是有效的血压值，请重新填写!");
        //return false;

        //}
        return true;
    }

    /*脉搏值范围验证提醒*/
    //function verifyP(pVal) {
    //	if (isNaN(pVal) || pVal < 0 || pVal > 180) {
    //		if (!confirm("脉搏的正常值范围为0-180，确定使用当前值：" + pVal)) {
    //			return false;
    //		}
    //	}
    //	return true;
    //}

    /*呼吸值范围验证提醒*/
    function verifyR(rVal) {
        if (isNaN(rVal) || rVal < 0 || rVal > 70) {
            if (!confirm("呼吸的正常值范围为0-70，确定使用当前值：" + rVal)) {
                return false;
            }
        }
        return true;
    }

    /*体温值范围验证提醒*/
    function verifyT(tVal) {
        if (isNaN(tVal) || tVal < 35 || tVal > 42) {
            if (!confirm("体温的正常值范围为35-42，确定使用当前值：" + tVal)) {
                return false;
            }
        }
        return true;
    }

    /*血氧饱和度值范围验证提醒*/
    function verifyXueYang(xyVal) {
        if (isNaN(xyVal) || xyVal < 0 || xyVal > 100) {
            if (!confirm("血氧饱和度的正常值范围为0-100，确定使用当前值：" + xyVal)) {
                return false;
            }
        }
        return true;
    }

    //快捷键录入相关事件
    function focusTd(td) {
        if (!td) {
            return;
        }
        td.css({
            "background-color": "#e9dfdf",
        });
    }

    function unFocusTd(td) {
        if (!td) {
            return;
        }
        td.css({
            "background-color": "transparent",
        });
    }

    function controlSelectModal(direction, dom) {
        var current = dom.find(".high-light");
        if (current.length) {
            if (direction === "up") {
                current.removeClass("high-light");
                current.prev().addClass("high-light");
            } else {
                current.removeClass("high-light");
                current.next().addClass("high-light");
            }
        } else {
            dom.find("li:first").addClass("high-light");
        }
    }

    function clickSelectModal(dom, index) {
        var current = dom.find(".high-light");
        current.trigger("click");
        m.onblurFormAll();
        m.updateRowData();
        dom.parent().next().trigger("click");
        //最后一列为下拉框
        if (dom.parent().parent().find('td').length - 2 != index) {
            dom.parent().next().trigger("click");
            dom.parent().next().select();
        }
        else {
            dom.parent().parent().find('td').eq(1).trigger("click");
            dom.parent().parent().find('td').eq(1).select();
        }
    }

    var KeybordCode = {
        enter: 13,
        up: 38,
        down: 40,
        left: 37,
        right: 39,
    };

    window.onkeydown = function () {
        var keyCode = event.keyCode;
        var lastEditFrom = m.lastEditFrom;
        var currentTd = lastEditFrom.$element;
        //获取下拉框
        var displayedSelectModal = $(".cell-select-modal:visible");
        //var rowIndex = currentTd.parent().data('index');
        if (currentTd) {
            switch (keyCode) {
                case KeybordCode.enter:
                    if (displayedSelectModal.length) {
                        clickSelectModal(displayedSelectModal, currentTd.index());
                        event.stopPropagation();
                        event.preventDefault();
                    }
                    //当前为textArea框不进行切换
                    else if (!currentTd.find('.cell-textArea').length) {
                        var right = currentTd.next();
                        right.trigger("click");
                        event.preventDefault();
                        event.stopPropagation();
                        //双击弹出
                        IsDbClick(right);
                    }
                    break;
                case KeybordCode.up:
                    if (displayedSelectModal.length) {
                        controlSelectModal("up", displayedSelectModal);
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    //不是下拉框时换行移动
                    else {
                        var cellIndex = currentTd.index();
                        var up = currentTd.parents().prev().find('td').eq(cellIndex);
                        up.trigger("click");
                        event.preventDefault();
                        event.stopPropagation();
                        //双击弹出
                        IsDbClick(up);
                    }
                    break;
                case KeybordCode.down:
                    if (displayedSelectModal.length) {
                        controlSelectModal("down", displayedSelectModal);
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    //不是下拉框时换行移动
                    else {
                        var cellIndex = currentTd.index();
                        var down = currentTd.parents().next().find('td').eq(cellIndex);
                        down.trigger("click");
                        event.preventDefault();
                        event.stopPropagation();
                        //双击弹出
                        IsDbClick(down);
                    }
                    break;
                case KeybordCode.left:
                    //屏蔽第一列复选框
                    if (!currentTd.prev().find('input[type=checkbox]').length) {
                        var right = currentTd.prev();
                        right.trigger("click");
                        event.preventDefault();
                        event.stopPropagation();
                        //双击弹出
                        IsDbClick(right);
                    }
                    break;
                case KeybordCode.right:
                    //焦点到最后一列，防止失去焦点
                    if (currentTd.parent().find('td').length - 2 != currentTd.index()) {
                        var right = currentTd.next();
                        right.trigger("click");
                        event.preventDefault();
                        event.stopPropagation();
                        //双击弹出
                        IsDbClick(right);
                    }
                    break;
            }
            //是否是双击
            function IsDbClick(right) {
                var tableColumns = m.tableColumns;
                var showType = -1;
                tableColumns.forEach(function (item, index) {
                    if (item.field == m.lastEditFrom.field) {
                        showType = item.showType;
                        return;
                    }
                });
                //双击弹出
                if (showType == 3) {
                    right.trigger("dblclick");
                }
            }
        }
    }

    window.addEventListener("click", function (event) {
        const target = $(event.target);
        if (target.parentsUntil(".table-editabal").last().is("tbody")) {
            return;
        } else {
            unFocusTd(m.lastEditFrom.$element);
            m.onblurFormAll();
            m.updateRowData();
        }
    });

    w.$tableEdit = m;
    w.cellEditable = cellEditable;
    w.cellSelect = cellSelect;
    w.cellCheck = cellCheck;
    w.cellTextArea = cellTextArea;
    w.cellModal = cellModal;
    w.selectMenuItem = selectMenuItem;
    w.recordDateEdit = recordDateEdit;
})(window)
