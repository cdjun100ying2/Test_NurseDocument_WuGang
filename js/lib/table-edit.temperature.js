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
 * @function init 初始化方法
 * @function setColumnData @returns {Array} 返回表格所需的columns配置数据
 * @function getFieldFilter 获取数据中各个组件类型,并在全局把各个类型的field集合数组储存起来
 */
(function(w) {
	//绑定事件
	var modalEvents;
	var cellSelectEvent;
	var cellCheckEvent;
	var cellModalEvent;

	m = {};
	m.isClick = true; //是否是点击触发的输入
	m.rowIndex = 0; //当前操作行

	m.init = function(options) {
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

		this.options.checkval = [
			{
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
		this.modalField.push('RecordDate');

		var _this = this;
		this.getFieldFilter(this.options.columns, function() {
			//console.log(_this.options.columns);
			if (_this.options.columns.length > 0) {
				_this.tableInit();
			} else {
				this.$table.addClass('hide');
				this.$table.parent().append('<p class="text-center text-gray" style="margin-top:60px;">' + _this.options.nodata +
					'</p>');
			}
		});
	}

	m.setColumnData = function(data) {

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
		data.forEach(function(item) {
			if (item.ParentId === '00000000-0000-0000-0000-000000000000') {
				parentData.push(item);
				_this.options.rowspan = 1;
			}
		});

		//需要拆分表头列的数据
		data.forEach(function(item) {
			if (item.ParentId !== '00000000-0000-0000-0000-000000000000') {
				childData.push(item);
				_this.options.rowspan = 2;
			}
		});

		//循环子数据,得到子表头配置项
		var columns = [];

		parentData.forEach(function(item) {
			if (item.ShowType === 1) {
				//select组件
				columns.push({
					field: item.Code,
					title: item.Name,
					valign: "middle",
					align: "center",
					colspan: 1,
					rowspan: _this.options.rowspan,
					width: item.Width + 'px',
					// width: '8%',
					formatter: cellSelect,
					events: cellSelectEvent
				})
			} else if (item.ShowType === 2) {
				//checkbox
				columns.push({
					field: item.Code,
					title: item.Name,
					valign: "middle",
					align: "center",
					colspan: 1,
					rowspan: _this.options.rowspan,
					width: item.Width + 'px',
					// width: '8%',
					formatter: cellCheck,
					events: cellCheckEvent
				})
			} else if (item.ShowType === 3 || item.ShowType === 4) {
				//textArea + 弹出的modal选择信息
				columns.push({
					field: item.Code,
					title: item.Name,
					valign: "middle",
					align: "center",
					colspan: 1,
					rowspan: _this.options.rowspan,
					width: item.Width + 'px',
					// width: '8%',
					formatter: cellTextArea,
				})
			} else if (item.ShowType === 3 || item.ShowType === 4) {
				//textArea + 弹出的modal选择信息
				columns.push({
					field: item.Code,
					title: item.Name,
					valign: "middle",
					align: "center",
					colspan: 1,
					rowspan: _this.options.rowspan,
					width: item.Width + 'px',
					// width: '8%',
					formatter: cellTextDate,
				})
			} else {
				//行内编辑
				columns.push({
					field: item.Code,
					title: item.Name,
					valign: "middle",
					align: "center",
					colspan: 1,
					rowspan: _this.options.rowspan,
					width: item.Width + 'px',
					// width: '8%',
					formatter: cellEditable,
				})
			}
		});

		/**
		 * 组装需要拆分子表头的父表头
		 */
		if (childData.length > 0) {
			//元素为ParentId的数组
			var hash = [];
			childData.forEach(function(item) {
				hash.push(item.ParentId);
			});

			//把hash数组去重,得到temp数组
			var temp = [];
			hash.forEach(function(item) {
				if (temp.indexOf(item) === -1) {
					temp.push(item);
				}
			});

			//遍历去重后的数组
			var newChildData = [];
			temp.forEach(function(item) {
				//相同ParenId的个数
				var itemNum = 0;
				//相同parentId的对象
				var thisItem = {};
				childData.forEach(function(e) {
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
			parentCol = columns.concat(newChildData);

			//循环子数据,得到子表头配置项
			var columnsChild = [];
			childData.forEach(function(item) {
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
				} else if (item.ShowType === 3 || item.ShowType === 4) {
					//textArea + 弹出的modal选择信息
					columnsChild.push({
						field: item.Code,
						title: item.Name,
						valign: "middle",
						align: "center",
						colspan: 1,
						rowspan: _this.options.rowspan,
						width: item.Width + 'px',
						// width: '8%',
						formatter: cellTextArea,
					})
				} else if (item.ShowType === 3 || item.ShowType === 4) {
					//textArea + 弹出的modal选择信息
					columnsChild.push({
						field: item.Code,
						title: item.Name,
						valign: "middle",
						align: "center",
						colspan: 1,
						rowspan: _this.options.rowspan,
						width: item.Width + 'px',
						// width: '8%',
						formatter: cellTextDate,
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
				this.options.appendCol.forEach(function(item) {
					item['rowspan'] = 2;
				});
				columnsAll[0] = columnsAll[0].concat(this.options.appendCol);
			} else {
				columnsAll = columnsAll.concat(this.options.appendCol);
			}
		}

		if (this.options.prependCol && this.options.prependCol.length > 0) {
			if (childCol.length > 0) {
				this.options.prependCol.forEach(function(item) {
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

		// console.log(columnsAll);

		return columnsAll;
	}

	/**
	 * 获取数据中各个组件类型
	 * @param {data} Array 
	 */
	m.getFieldFilter = function(data, func) {
		var _this = this;
		data.forEach(function(item) {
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
			}
		});
		typeof func === 'function' && func();
	}


	m.tableInit = function() {
		//console.log(this.setColumnData(this.options.columns));
		var _this = this;

		this.tableEvent();
		
		this.$table.bootstrapTable("destroy");
		this.$table.bootstrapTable({
			columns: this.setColumnData(this.options.columns),
			data: this.options.data,
			height: this.options.tableHeight,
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
			showColumns: false, //是否显示所有的列
			showRefresh: false, //是否显示刷新按钮
			clickToSelect: false, //是否启用点击选中行
			uniqueId: "ExecuteCode", //每一行的唯一标识，一般为主键列
			showToggle: false, //是否显示详细视图和列表视图的切换按钮
			cardView: false, //是否显示详细视图
			detailView: false, //是否显示父子表
            onClickCell: function (field, value, row, $element) {				
				//快捷键
				unFocusTd(m.lastEditFrom.$element);
				focusTd($element);
				
				event.stopPropagation();
				event.preventDefault();
				_this.isClick = true;
				_this.changeVal(field, value, row, $element);
			},
			onDblClickCell: function(field, value, row, $element) {
				event.stopPropagation();
				event.preventDefault();
				var modalField = _this.modalField;
				if (modalField.indexOf(field) > -1) {
					typeof _this.options.dbClickModalComfirm === 'function' && _this.options.dbClickModalComfirm(field, value,
						row, $element);
				}
			},
			onClickRow: function(row, $element) {
				event.stopPropagation();
				event.preventDefault();
				typeof _this.options.dbOnClickRow === 'function' && _this.options.dbOnClickRow(
					row, $element);
			}
		});
		//表格可拖动
		if (_this.options.resizable === true) {
			$("table").colResizable();
		}
		// _this.keyWordEvent();
	}

	/**
	 * 	行内编辑
	 */

    m.getEditForm = function (field, value, row, $element, func) {
		var thisIndex = $element.parent().attr('data-index');
		var lastIndex;
		if (!$.isEmptyObject(this.lastEditFrom.$element)) {
			lastIndex = this.lastEditFrom.$element.parent().attr('data-index');
		}
		//重复点击同一个表格,不做任何操作
		if (field === this.lastEditFrom.field && thisIndex === lastIndex) {
			return;
		}
		this.updateRowData();
		this.rowIndex = this.options.data.indexOf(row); //点击输入更新为实际点击行
		this.lastEditFrom = {
			field,
			value,
			row,
			$element
		};
		typeof func === 'function' && func();
	}
    m.changeVal = function (field, value, row, $element) {
		var _this = this;
		_this.keyWordEvent(field, $element);
		var selectField = _this.selectField;
		// var isSelectList=$element.find('span').hasClass('cell-select-text');
		if (selectField.indexOf(field) > -1) {
			// if (isSelectList) {
			//下拉选择器
			_this.getSelectFrom(field, value, row, $element);
		} else {
			//行内编辑
			_this.getEditForm(field, value, row, $element, function() {
				//form表单显示隐藏
				_this.formValiable(field, value, row, $element);
			});
		};
	}
	m.updateRowData = function() {

		if (!$.isEmptyObject(this.lastEditFrom)) {
			var thisVal = this.lastEditFrom.$element.find('.cell-form').val();
			var $thisText = this.lastEditFrom.$element.find('.cell-text');
			var thisField = this.lastEditFrom.field;
			var thisRow = this.lastEditFrom.row;
			// var rowIndex = this.options.data.indexOf(this.lastEditFrom.row);
			// this.rowIndex=rowIndex;
			// console.log(this.rowIndex);
			//校验表格值的有效性
			// if (this.checkCellVal(thisField, thisVal)) {
			// 	console.log('12121');
			// 	this.lastEditFrom.$element.find('.cell-form').html(thisVal);
			// 	return;
			// }
			$thisText.html(thisVal);

			if (this.lastEditFrom.field === 'RecordDate') {
				thisVal = thisVal.split('<br>').join(" ");
			}
			try {
                if (thisVal != undefined) {
					this.options.data[this.rowIndex][thisField] = thisVal;
				}
			} catch (e) {
				console.error(e)
			}
			// console.log('触发回调函数' + JSON.stringify(this.lastEditFrom));
			typeof this.options.afterOnBlur === 'function' && this.options.afterOnBlur(this.lastEditFrom, this.rowIndex);
			unFocusTd(this.lastEditFrom.$element);
			this.lastEditFrom = {};
		}
	}

    m.formValiable = function (field, value, row, $element) {
		var _this = this;
		this.onblurFormAll();
		var $form = $element.find('.cell-form');
		var $text = $element.find('.cell-text');
		$form.removeClass('hide');
		$text.addClass('hide');
		if ($form.val() === '-') {
			$form.val('');
		}
		
		$element.find('.cell-form').trigger('focus');
	}
	
	/*获取输入框焦点位置*/
	m.getCursorPosition = function(tag) {
		var el = tag.get(0);
		var pos = 0;
		if ('selectionStart' in el) {
			pos = el.selectionStart;
		} else if ('selection' in document) {
			el.focus();
			var Sel = document.selection.createRange();
			var SelLength = document.selection.createRange().text.length;
			Sel.moveStart('character', -el.value.length);
			pos = Sel.text.length - SelLength;
		};
		return pos;
	}
	/**
	 * 行内选择器
	 */
	m.getSelectFrom = function(field, value, row, $element) {
		//禁止后退键 作用于Firefox、Opera
		document.onkeypress = banBackSpace;
		//禁止后退键  作用于IE、Chrome
		document.onkeydown = banBackSpace;
		// console.log($element);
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
	m.dbClickModal = function(field, value, row, $element, func) {
		$.get('./modal-observation-measure.html', {}, function(ret) {
			var modalOpt = {
				type: 'normal',
				session: 'text',
				title: '多选',
				content: ret,
				toggleModal: false
			};
			$modal.init(modalOpt, function(obj) {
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
	m.modalComfirm = function(field, value, row, $element, val) {
		var $text = $element.find('.cell-text');
		var $form = $element.find('.cell-form');
		$text.text(val);
		$form.val(val);
		this.lastEditFrom = {
			field,
			val,
			row,
			$element
		};
		this.updateRowData();
	}

	//select组件点击的显示隐藏
	m.visibleSelect = function($element, type, field) {
		var $modal = $element.find('.cell-select-modal');
		if (type === 'show') {
			$modal.removeClass('hide');
		} else if (type === 'hide') {
			$modal.addClass('hide');
		}
	}

	/**
	 * 校验表格输入的值是否有效
	 */
	m.checkCellVal = function(field, val) {
		var thisStatus;
		this.options.checkval.forEach(function(item) {
			if (item.field === field && item.maxValue < Number(val)) {
				$alert.show({
					type: "error",
					text: item.alert,
					positions: "center",
					duration: 3000
				});
				thisStatus = true;
			} else if (item.field === field && isNaN(val)) {
				$alert.show({
					type: "error",
					text: item.chinesealert,
					positions: "center",
					duration: 3000
				});
				thisStatus = true;
			}
		});
		return thisStatus;
	}


	/**
	 * 隐藏所有table的form编辑框和select组件
	 */
	m.onblurFormAll = function() {
		//隐藏所有显示的form框
		var $formAll = this.$table.find('.cell-form');
		var $textAll = this.$table.find('.cell-text');
		$formAll.addClass('hide');
		$textAll.removeClass('hide');

		//隐藏所有显示的select组件
		var $select = this.$table.find('.cell-select-modal');
		$select.addClass('hide');

		// //禁止后退键 作用于Firefox、Opera
		// document.onkeypress = banBackSpace;
		// //禁止后退键  作用于IE、Chrome
		// document.onkeydown = banBackSpace;
	}

	//$('body').click(function() {
	//	//禁止后退键 作用于Firefox、Opera
	//	document.onkeypress = banBackSpace;
	//	//禁止后退键  作用于IE、Chrome
	//	document.onkeydown = banBackSpace;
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
			'click .cell-select-item': function($element, val, row, index) {
				event.stopPropagation();
				event.preventDefault();
				var wrapper = $element.target.parentNode.parentNode;
				_this.visibleSelect($(wrapper), 'hide');

				// console.log($element.target.innerHTML);
				// var val = $($element.target).attr('data-type');
				var val = $($element.target).attr('data-text');
				var $text = $(wrapper).find('.cell-select-text');
				var field = $(wrapper).find('.cell-select-text').attr('data-type');
				
				$text.html(val);
				_this.options.data[index][field] = val;
				//console.log(_this.options.data[index]);
			}
		}
		cellCheckEvent = {
			'click .iconfont': function($element, val, row, index) {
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

	m.keyWordEvent = function(field, $element) {
		document.onkeydown = function(e) {
			var currKey = 0,
				e = e || event;
			currKey = e.keyCode || e.which || e.charCode; //支持IE、FF 
			// console.log(currKey);
			if (currKey === 13 || currKey === 32 || currKey === 8) { // || currKey === 32
				if (field !== 'Shit' && currKey !== 8) {
					window.event.returnValue = false;
				}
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
		if ($tableEdit.options.readOnly.indexOf(field) > -1) {
			return val;
		} else {
			var val = val || '';
			var text = '<span class="cell-text" data-field="' + field + '">' + val + '</span>';
			var form =
				'<input type="text" style="width:100%; height:30px; border:1px solid blue; text-align:center;" class="cell-form hide" value="' +
				val + '">';
			var html = text + form;
			return html;
		}
	}

	function cellTextDate(val, row, index, field) {
		if ($tableEdit.options.readOnly.indexOf(field) > -1) {
			return val;
		} else {
			var val = val || '';
			var text = '<span class="cell-text" data-field="' + field + '">' + val + '</span>';
			var form =
                '<input type="time" style="width:100%; height:30px; border:1px solid blue; text-align:center;" class="cell-form hide" value="' +
                val + '">'; 
			var html = text + form;
			return html;
		}
	}

	/**
	 * 	行内textArea + 双击modal
	 */
    function cellTextArea(val, row, index, field) {
		if (field === 'RecordDate') {
			var dataStr = val.split(" ").join('</br>');
			var text = '<span class="cell-text" data-field="' + field + '">' + dataStr + '</span>';
			var form = '<input type="text" class="cell-form hide" value="' + dataStr + '">';
			var html = text + form;
			return html;
		} else {
			var val = val || '';
			var text = '<span class="cell-text cell-textArea" data-field="' + field +
				'" style="text-align:center; position:relative; top:2px; overflow:hidden;">' + val + '</span>';
			// var form = '<textarea class="cell-formArea hide" style="width:100%; text-align:left;" type="text">' + val + '</textarea>';
			var form =
                '<textarea type="text" style="width:100%; height:30px; padding:0; border:1px solid blue; " value="' +
                val + '" class="cell-form cell-formArea hide">' + val + '</textarea>';
            var html = text + form;
			return html;
		}
	}

	/**
	 * 行内选择器
	 */
	function cellSelect(val, row, index, field) {
		var selectArr = $tableEdit.options.selectVal[field];
		var val = val || '';
		var text = '<span class="cell-select-text" data-field="' + field + '" data-type="' + field + '">' + val + '</span>';

		var liHtml = '<li class="cell-select-item" data-text="" data-type="">(空)</li>';
		// var liHtml
		if (selectArr instanceof Array && selectArr.length > 0) {
			selectArr.forEach(function(item) {
				liHtml += '<li class="cell-select-item" data-text="'+item.text+'" data-type="' + item.value + '">' + item.text + '</li>';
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

	function clickSelectModal(dom) {
		var current = dom.find(".high-light");
		current.trigger("click");
		m.onblurFormAll();
		m.updateRowData();
		dom.parent().next().trigger("click");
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
		var currentTd = m.lastEditFrom.$element;
		//获取下拉框
		var displayedSelectModal = $(".cell-select-modal:visible");
		var rowIndex = currentTd.parent().data('index');
		if (currentTd) {
			switch (keyCode) {
				case KeybordCode.enter:
					if (displayedSelectModal.length) {
						clickSelectModal(displayedSelectModal);
						event.preventDefault();
						event.stopPropagation();
					}
					break;
				case KeybordCode.up:
					if (displayedSelectModal.length) {
						controlSelectModal("up", displayedSelectModal);
						event.preventDefault();
						event.stopPropagation();
					}
					//不是下拉框时换行移动
					else if (rowIndex > 0) {
						var cellIndex = currentTd.index();
						var up = currentTd.parents().prev().find('td').eq(cellIndex);
						up.trigger("click");
						event.preventDefault();
						event.stopPropagation();
					}
					break;
				case KeybordCode.down://向下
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
					}
					break;
				case KeybordCode.left:
					//屏蔽第一列复选框
					if (!currentTd.prev().find('input[type=checkbox]').length) {
						var left = currentTd.prev();
						left.trigger("click");
						showCellForm(left)
						event.preventDefault();
						event.stopPropagation();
					}
					break;
				case KeybordCode.right:
					var right = currentTd.next();
					right.trigger("click");
					showCellForm(right)
					event.preventDefault();
					event.stopPropagation();
					break;
			}
		}
	}
	function showCellForm(tag) {
		tag.find('.cell-text').addClass('hide');
		tag.find('.cell-form').removeClass('hide').trigger('focus');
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
})(window);
