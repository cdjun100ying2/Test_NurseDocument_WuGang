(function(w) {
	var m = {};

	//复选框渲染
	var operateEvents = {
		'click .iconfont': function(e, value, row, index) {
			var dataType = $(e.target).attr('data-type');
			//起搏器
			if (dataType === 'IsUsePacemaker') {
				row.IsUsePacemaker = !row.IsUsePacemaker;
			} else if (dataType === 'IsSuddenFever') {
				row.IsSuddenFever = !row.IsSuddenFever;
			} else if (dataType === 'IsUseRespirator') {
				row.IsUseRespirator = !row.IsUseRespirator;
			} else if (dataType === 'IsHibernation')
				row.IsHibernation = !row.IsHibernation;
			$(m.options.el).bootstrapTable('updateRow', {
				index: index,
				row: row
			});
		}
	};
	m.options = {
		$table: {},
		dbClickEle: {},
		columnsOpt: [{
				field: '',
				checkbox: true,
				title: '',
				align: 'center'
			},
			{
				field: 'TimeFrame',
				title: '时段',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'Temperature',
				title: '体温',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';


					return (text + input);
				}
			},
			{
				field: 'Pulse',
				title: '脉搏',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'Breath',
				title: '呼吸',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'HeartRate',
				title: '心率',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'BackPropagation',
				title: '血压',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'Pain',
				title: '疼痛',
				align: 'center',
				editable: {
					type: 'select',
					source: JSON.parse(localStorage.getItem('Pain')),
					title: "疼痛", //编辑框的标题
					disabled: false, //是否禁用编辑
					emptytext: "-", //空值的默认文本
					mode: "popup", //编辑框的模式：支持popup和inline两种模式，默认是popup
					validate: function(value) { //字段验证
						// 						if (!$.trim(value)) {
						// 							return '不能为空';
						// 						}
					}
				}
			},
			{
				field: 'CoolType',
				title: '降温方式',
				align: 'center',
				editable: {
					type: 'select',
					source: JSON.parse(localStorage.getItem('CoolType')),
					title: "降温方式", //编辑框的标题
					disabled: false, //是否禁用编辑
					emptytext: "-", //空值的默认文本
					mode: "popup", //编辑框的模式：支持popup和inline两种模式，默认是popup
					validate: function(value) { //字段验证
						// 						if (!$.trim(value)) {
						// 							return '不能为空';
						// 						}
					}
				}
			},
			{
				field: 'MeasureWay',
				title: '测温方式',
				align: 'center',
				//formatter: formatFunc,
				editable: {
					type: 'select',
					source: JSON.parse(localStorage.getItem('MeasureWay')),
					title: "测温方式", //编辑框的标题
					disabled: false, //是否禁用编辑
					emptytext: "-", //空值的默认文本
					mode: "popup", //编辑框的模式：支持popup和inline两种模式，默认是popup
					validate: function(value) { //字段验证
						// 						if (!$.trim(value)) {
						// 							return '不能为空';
						// 						}
					}
				}
			},
			{
				field: 'Shit',
				title: '大便',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'UnmeasuredCause',
				title: '未测原因',
				align: 'center',
				editable: {
					type: 'select',
					source: JSON.parse(localStorage.getItem('UnmeasuredCause')),
					title: "未测原因", //编辑框的标题
					disabled: false, //是否禁用编辑
					emptytext: "-", //空值的默认文本
					mode: "popup", //编辑框的模式：支持popup和inline两种模式，默认是popup
					validate: function(value) { //字段验证
						// 						if (!$.trim(value)) {
						// 							return '不能为空';
						// 						}
					}
				}
			},
			{
				field: 'Height',
				title: '身高',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined || value == 0)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'Weight',
				title: '体重',
				align: 'center',
				formatter: function(value, row, index, fieid) {
					if (value == undefined || value == 0)
						value = '';
					var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
					var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onblur="javascript:$bsTable.inputblur(event,this,\'' +
						index + '\',\'' + fieid + '\',\'' + m.options.el + '\')"  class="form-control hide" />';
					return (text + input);
				}
			},
			{
				field: 'IsUseRespirator',
				title: '呼吸机',
				align: 'center',
				events: operateEvents,
				formatter: function(value, row, index, fieid) {
					var checkStatus = value ? 'iconfuxuankuang-' : 'iconfuxuankuang-1';
					var html = '<span data-type="' + fieid + '" class="iconfont ' + checkStatus + '"></span>';
					return html;
				}
			},
			{
				field: 'IsUsePacemaker',
				title: '起搏器',
				align: 'center',
				events: operateEvents,
				formatter: function(value, row, index, fieid) {
					var checkStatus = value ? 'iconfuxuankuang-' : 'iconfuxuankuang-1';
					var html = '<span data-type="' + fieid + '" class="iconfont ' + checkStatus + '"></span>';
					return html;
				}
			},
			//{
			//	field: 'IsSuddenFever',
			//	title: '突然发热',
			//	align: 'center',
			//	events: operateEvents,
			//	formatter: function(value, row, index, fieid) {
			//		var checkStatus = value ? 'iconfuxuankuang-' : 'iconfuxuankuang-1';
			//		var html = '<span data-type="' + fieid + '" class="iconfont ' + checkStatus + '"></span>';
			//		return html;
			//	}
			//},
			{
				field: 'IsHibernation',
				title: '人工冬眠',
				align: 'center',
				events: operateEvents,
				formatter: function (value, row, index, fieid) {
					var checkStatus = value ? 'iconfuxuankuang-' : 'iconfuxuankuang-1';
					var html = '<span data-type="' + fieid + '" class="iconfont ' + checkStatus + '"></span>';
					return html;
				}
			},
		]
	};

	m.tableInit = function(el, data, dataView) {
		var _this = this;
		_this.options.$table = $(el);
		_this.options.el = el;
		_this.options.data = data;
		_this.options.dataView = dataView;
		m.tableShow();
	}
	m.tableShow = function() {
		$(this.options.el).bootstrapTable("destroy");
		$(this.options.el).bootstrapTable({
			data: this.options.data,
			dataType: 'json',
			theadClasses: '',
			classes: 'table table-bordered',
			//这里是标志id  和 parentIdField有关系
			idField: '',
			checkboxHeader: false,
			columns: this.options.columnsOpt,
			//在哪一列展开树形
			treeShowField: '',
			//指定父id列
			parentIdField: '',
			onResetView: function(data) {},
			onClickRow: function(row, $element, field) {
				// var tableData = $(m.options.el).bootstrapTable('getData');
				// if(field === 'type'){
				//     console.log(this);
				//     // $('.form-group').addClass('hide');
				//     $(this).find('.form-group').removeClass('hide');
				// }
			},
			onClickCell: function(field, value, row, $ele) {
				if ($ele.find('span').attr('data-view') === 'readOnly') {
					return;
				}
				var _this = $ele;

				//判断表中是否有未保存的form表单
				// if (!$.isEmptyObject(m.options.dbClickEle)) {
				// 	$alert.show({
				// 		type: "error",
				// 		text: "请先保存已修改的数据",
				// 		positions: "center",
				// 		duration: 2000
				// 	});
				// 	return;
				// }

				//当表中有未保存的值,该对象不为空
				m.options.dbClickEle = {
					ele: $ele
				};

				var editable = _this.find('input').hasClass('hide');
				if (!editable) {
					return;
				} else {
					var _thisWidth = _this.css('width');
					_this.find('input').css('width', _thisWidth);
					_this.find('input').removeClass('hide');
					_this.find('input').focus();
					_this.find('span').addClass('hide');
				}
			},
			onDblClickCell: function(fieid, value, row, $ele) {

			}
		});
	}
	m.editable = function(value, row, index, fieid) {
		var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
		var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
			index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" onBlur="javascript:$bsTable.blur(event,this,\'' +
			index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" class="form-control hide" />';
		return (text + input);
	}

	m.keyComfirm = function(event, ele, index, fieid, el) {
		//保存表单,该对象置空;
		m.options.dbClickEle = {};

		//获取表单中的值
		var $text = $(ele).prev();
		if (event.keyCode === 13 || event.which === 13) {
			//回车按钮
			m.loadData($(ele), index, fieid, el)
		}
	}

	m.inputblur = function(event, ele, index, fieid, el) {
		//保存表单,该对象置空;
		m.options.dbClickEle = {};
		//获取表单中的值
		var $text = $(ele).prev();

		m.loadData($(ele), index, fieid, el)
	}

	//刷新table数据
	m.loadData = function(ele, index, fieid, el) {
		//把新的值装到数据中对应的位置
		m.options.data[index][fieid] = ele.val();
		//刷新table
		$(el).bootstrapTable('load', m.options.data);
	}

	m.addPro = function(name, id) {
		$(m.options.el).bootstrapTable('destroy');
		var columns = {
			field: id,
			title: name,
			align: 'center',
			formatter: function(val, row, index, fieid) {
				var value = val ? val : '-';
				var text = '<span data-index="index" data-view="' + m.options.dataView + '">' + value + '</span>';
				var input = '<input type="text" value="' + value + '" onKeyDown="javascript:$bsTable.keyComfirm(event,this,\'' +
					index + '\',\'' + fieid + '\',\'' + m.options.el + '\')" class="form-control hide" />';
				return (text + input);
			}
		}
		m.options.columnsOpt.push(columns);
		m.tableShow();
		$(m.options.el).bootstrapTable('load', m.options.data);
	}
	w.$bsTable = m;
})(window);
