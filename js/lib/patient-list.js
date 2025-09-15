(function (w) {
	'use strict'
	var m = {};
	m.isAdvancedQuery = false;


	m.init = function (options) {

		var hospatilType = localStorage.getItem('HospatilSearchType') || 0;		//（0：在院；1：出院；2：高级）
		var exchangeType = localStorage.getItem('ExchangeSearchType') || -1;	//（-1：全部；0：转出；1：转入）

		if (hospatilType == 2) {
			m.isAdvancedQuery = true;

			var intoDay = localStorage.getItem('IntoDay') || "";
			var changeInto = localStorage.getItem('ChangeInto') || "";
			var feverDay = localStorage.getItem('FeverDay') || "";
			var highFeverDay = localStorage.getItem('HighFeverDay') || "";
			var shitDay = localStorage.getItem('ShitDay') || "";
			var childbirthDay = localStorage.getItem('ChildbirthDay') || "";
			var afterOperationDay = localStorage.getItem('AfterOperationDay') || "";
			var temBegin = localStorage.getItem('TemBegin') || "";
			var temEnd = localStorage.getItem('TemEnd') || "";
			var painGreater = localStorage.getItem('PainGreater') || "";
			var painLess = localStorage.getItem('PainLess') || "";

			// $('#IntoDay').val(intoDay);
			// $('#changeInto').val(changeInto);
			// $('#feverDay').val(feverDay);
			// $('#highFeverDay').val(highFeverDay);
			// $('#shitDay').val(shitDay);
			// $('#childbirthDay').val(childbirthDay);
			// $('#afterOperationDay').val(afterOperationDay);
			// $('#temBegin').val(temBegin);
			// $('#temEnd').val(temEnd);
			// $('#painGreater').val(painGreater);
			// $('#painLess').val(painLess);

			//提交参数对象
			this.parameter = {
				OrgCode: $main.OrgIdOrgId().OrgCode,
				IntoDay: intoDay,
				ChangeInto: changeInto,
				FeverDay: feverDay,
				HighFeverDay: highFeverDay,
				ShitDay: shitDay,
				ChildbirthDay: childbirthDay,
				AfterOperationDay: afterOperationDay,
				TemBegin: temBegin,
				TemEnd: temEnd,
				PainGreater: painGreater,
				PainLess: painLess,
				IsSearchBaby: false,
				HospatilSearchType: hospatilType, //（0：在院；1：出院；2：高级）
			}
		}

		else {
			var userNameCard = localStorage.getItem('UserNameCare') || "";
			var outBeginDate = localStorage.getItem('OutBeginDate') || "";
			var outEndDate = localStorage.getItem('OutEndDate') || "";
			var inHospatilDate = localStorage.getItem('InHospatilDate') || "";
			var orderByFilter = localStorage.getItem('OrderByFilter') || 0;	 //排序字段（0：床位号；1：出院时间；2：入院时间）
			var orderByType = localStorage.getItem('OrderByType') || 0; 	 //排序方式（0：升序；1：降序）

			// $('#userNameCard').val(userNameCard);
			// $('#beginTime1').val(outBeginDate);
			// $('#endTime1').val(outEndDate);
			// $('#ihTime').val(inHospatilDate);

			//提交参数对象
			this.parameter = {
				Sign: '111',
				AppKey: '111',
				TimeStamp: '20190507',
				HospatilSearchType: hospatilType, //（0：在院；1：出院；2：高级）
				ExchangeSearchType: exchangeType, //（-1：全部；0：转出；1：转入）
				OrgCode: $main.OrgIdOrgId().OrgCode, //组织部门编码
				UserCode: $main.getLocalData().LoginName,	//当前登录操作员账号
				PatientName: userNameCard, //病人姓名 
				InpatientNo: userNameCard, //住院号
				IsTubeBed: false,
				OutBeginDate: outBeginDate,
				OutEndDate: outEndDate,
				InHospatilDate: inHospatilDate,
				OrderByFilter: orderByFilter, //排序字段（0：床位号；1：出院时间；2：入院时间）
				OrderByType: orderByType  //排序方式（0：升序；1：降序）
			}
		}
		//全部的患者
		this.allPatient = [];
		//一个患者
		this.onePatient;
		this.options = {};
		this.options['ele'] = '.patient-wrapper';
		this.options['afterMounted'] = '';
		for (var i in options) {
			this.options[i] = options[i];
		}
		this.$tag = $(this.options['ele']);
		m.createDom();
	}
	m.createDom = function () {
		var hosHtml, tabHtml, outhtml, advancedQueryhtml;
		if (this.parameter.HospatilSearchType != 2) {

			var outBeginDate = localStorage.getItem('OutBeginDate') || "";
			var outEndDate = localStorage.getItem('OutEndDate') || "";
			//console.log(this.parameter.ExchangeSearchType);
			if (this.parameter.ExchangeSearchType == -1) {
				tabHtml = '<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0 active">全部</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">转入</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">转出</div>';
			} else if (this.parameter.ExchangeSearchType == 1) {
				tabHtml = '<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">全部</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0 active">转入</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">转出</div>';
			} else if (this.parameter.ExchangeSearchType == 0) {
				tabHtml = '<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">全部</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0">转入</div>' +
					'<div class="col-lg-4 col-md-4 col-sm-4 blue-padded-0 active">转出</div>';
			}
			outhtml = '<div class="input-group outinfo">' +
				'<input id="beginTime1" inputType="date" class="form-control"  placeholder="出院开始时间" value="'+ outBeginDate +'">' +
				'</div>' +
				'<div class="input-group outinfo">' +
				'<input id="endTime1" inputType="date" class="form-control"  placeholder="出院结束时间" value="'+ outEndDate +'">' +
				'</div>';
		}
		//是否是高级搜索
		if (this.parameter.HospatilSearchType == 2) {
			hosHtml = '<label for="hospital">' +
				'<input type="radio" name="hispital" value="在院" />' +
				'<span class="blue-margin-l-10">在院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="出院"  />' +
				'<span class="blue-margin-l-10">出院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="高级" checked />' +
				'<span class="blue-margin-l-10">高级</span>' +
				'</label>';
		}
		else if (this.parameter.HospatilSearchType == 0) {
			hosHtml = '<label for="hospital">' +
				'<input type="radio" name="hispital" value="在院" checked />' +
				'<span class="blue-margin-l-10">在院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="出院" />' +
				'<span class="blue-margin-l-10">出院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="高级" />' +
				'<span class="blue-margin-l-10">高级</span>' +
				'</label>';
		} else if (this.parameter.HospatilSearchType == 1) {
			hosHtml = '<label for="hospital">' +
				'<input type="radio" name="hispital" value="在院" />' +
				'<span class="blue-margin-l-10">在院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="出院" checked />' +
				'<span class="blue-margin-l-10">出院</span>' +
				'</label>' +
				'<label for="hospital" class="blue-margin-l-15">' +
				'<input type="radio" name="hispital" value="高级" />' +
				'<span class="blue-margin-l-10">高级</span>' +
				'</label>';
		}
		var showhtml = '';
		if (this.parameter.HospatilSearchType == 2) {//是否是高级搜索

			var intoDay = localStorage.getItem('IntoDay') || "";
			var changeInto = localStorage.getItem('ChangeInto') || "";
			var feverDay = localStorage.getItem('FeverDay') || "";
			var highFeverDay = localStorage.getItem('HighFeverDay') || "";
			var shitDay = localStorage.getItem('ShitDay') || "";
			var childbirthDay = localStorage.getItem('ChildbirthDay') || "";
			var afterOperationDay = localStorage.getItem('AfterOperationDay') || "";
			var temBegin = localStorage.getItem('TemBegin') || "";
			var temEnd = localStorage.getItem('TemEnd') || "";
			var painGreater = localStorage.getItem('PainGreater') || "";
			var painLess = localStorage.getItem('PainLess') || "";

			showhtml = '<div class="panel-body">' +
				'<form class="form-inline">' +
				'<div class="form-group" id="advancedQuery">' +
				'<div class="input-group">' +
				'<span class="order-title form-control" style="width:85px">入院小于</span><input type="text" id="IntoDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ intoDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">转入小于</span><input type="text" id="changeInto" class="form-control" placeholder="天数" style="width: 67px;"  value="'+ changeInto +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">发热小于</span><input type="text" id="feverDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ feverDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">高热小于</span><input type="text" id="highFeverDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ highFeverDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">大便大于</span><input type="text" id="shitDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ shitDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">分娩小于</span><input type="text" id="childbirthDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ childbirthDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">术后小于</span><input type="text" id="afterOperationDay" class="form-control" placeholder="天数" style="width: 67px;" value="'+ afterOperationDay +'"><span>天</span>' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">体温区间</span><input type="text" id="temBegin" style="width: 40px;" value="'+ temBegin +'"><span style="width: 0px;">-</span><input type="text" id="temEnd" style="width: 40px;" value="'+ temEnd +'">' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">疼痛区间</span><input type="text" id="painGreater" style="width: 40px;" value="'+ painGreater +'"><span style="width: 0px;">-</span><input type="text" id="painLess" style="width: 40px;" value="'+ painLess +'">' +
				'</div>' +
				'<div class="input-group ">' +
				'<span class="order-title form-control" style="width:85px">仅新生儿</span></span><input type="checkbox" id="onlyBaby" style="margin-top: 8px;">' +
				'</div>' +
				'<div class="input-group" style="margin-left: 24px;">' +
				'<div id="btnVancedSearch" class="input-group-addon">查询</div>' +
				'</div>' +
				'<div class="input-group">' +
				'</div>' +
				'</div>' +
				'</form>' +
				'</div>' +
				'<div class="panel-body border-top-1px">' +
				'<div class="container-fluid">';
		}
		else {

			var userNameCard = localStorage.getItem('UserNameCare') || "";
			
			var inHospatilDate = localStorage.getItem('InHospatilDate') || "";

			showhtml = '<div class="panel-body">' +
				'<form class="form-inline">' +
				'<div class="form-group" id="advancedQuery">' +
				'<div class="input-group">' +
				'<input type="text" id="userNameCard" class="form-control" placeholder="姓名/住院号" value="'+ userNameCard +'">' +
				'</div>' +
				'<div class="input-group inhottime">' +
				'<input id="ihTime" inputType="date" class="form-control"  placeholder="入院时间" value="'+ inHospatilDate +'" style="width: 179px; margin-top:2px; margin-right:10px;">' +
				'</div>' +
				outhtml +
				'<div class="input-group" style="margin-top: 2px;">' +
				'<div id="btnSearch" class="input-group-addon" style="border-radius:0px; height:33px;">查询</div>&nbsp;&nbsp;' +
				'</div>' +
				// '<div class="input-group">' +
				// '<div id="SearchXT" class="input-group-addon" style="border-radius:0px;">查看血糖</div>&nbsp;&nbsp;' +
				// '</div>' +
				'<br /><div class="input-group">' +
				'<span class="order-title">排序：</span>' +
				'<a id="bedasc" href="javascript:" class="input-group-order"><span class="order-span" style="margin-right: 6px;">床升</span></a><a id="beddesc"  href="javascript:" class="input-group-order"><span class="order-span" style="margin-right: 6px;">床降</span></a><a id="dateasc"  href="javascript:" class="input-group-order"><span class="order-span" style="margin-right: 6px;">时升</span></a><a id="datedesc"  href="javascript:" class="input-group-order"><span class="order-span">时降</span></a>' +
				'</div>' +

				'</div>' +
				'</form>' +
				'</div>' +
				'<div class="panel-body border-top-1px">' +
				'<div class="container-fluid">' +
				'<div id="patientTab" class="row text-center tab-select">' + tabHtml + '</div>';
		}
		var html = '<div class="header-top">' +
			'<div class="panel panel-default blue-margin-b-0">' +
			showhtml +
			'</div>' +
			'</div>' +
			'<div class="panel-body border-top-1px">' +
			'<div class="form-inline text-center">' + hosHtml + '</div>' +
			'</div>' +
			'</div>' +
			'</div>' +
			'<div class="header-content" id="patientBox">' +
			'<ul class="sicker-list container-fluid">' +
			'</ul>' +
			'</div>';
		this.$tag.html(html);
		if (this.parameter.HospatilSearchType == 0) {
			$('.outinfo').hide();
			$('#beginTime1').val('')
			$('#endTime1').val('')
		}
		m.EventsInit();
		m.getPatient();
	}
	m.EventsInit = function () {
		var _this = this;
		//根据全部|转入|转出来查询患者列表
		$(document).on('click', '#patientTab div', function () {
			var text = $(this).html();
			if (text === '全部') {
				_this.parameter.ExchangeSearchType = -1;
				localStorage.setItem('ExchangeSearchType', -1);
			}
			if (text === '转出') {
				_this.parameter.ExchangeSearchType = 0;
				localStorage.setItem('ExchangeSearchType', 0);
			}
			if (text === '转入') {
				_this.parameter.ExchangeSearchType = 1;
				localStorage.setItem('ExchangeSearchType', 1);
			}
			$(this).addClass('active').siblings().removeClass('active');

			//重新渲染列表
			m.getPatient();
		})

		//根据选中的在院|出院查询患者列表
		$('input[type=radio]').click(function () {
			m.isAdvancedQuery = false;
			$(this).parent().siblings().children('input[type=radio]').attr('checked', false);
			localStorage.setItem("onePatientCode", '')
			var rtext = $(this).val();
			if (rtext === '在院') {
				$('.outinfo').hide();
				$('.inhottime').show();

				_this.parameter.OutBeginDate = '';
				_this.parameter.OutEndDate = '';
				_this.parameter.InHospatilDate = '';
				_this.parameter.HospatilSearchType = 0;
				_this.parameter.OrderByFilter = 0;
				_this.parameter.OrderByType = 0;
				_this.parameter.ExchangeSearchType = -1;

				$('#userNameCard').val('');
				$('#beginTime1').val('');
				$('#endTime1').val('');
				$('#ihTime').val('');

				localStorage.setItem('UserNameCare', '');
				localStorage.setItem('OutBeginDate', '');
				localStorage.setItem('OutEndDate', '');
				localStorage.setItem('InHospatilDate', '');
				localStorage.setItem('HospatilSearchType', 0);
				localStorage.setItem('OrderByFilter', 0);
				localStorage.setItem('OrderByType', 0);
			}
			else if (rtext === '出院') {
				$('.outinfo').show();
				$('.inhottime').hide();
				_this.parameter.OutBeginDate = '';
				_this.parameter.OutEndDate = '';
				_this.parameter.InHospatilDate = '';
				_this.parameter.HospatilSearchType = 1;
				_this.parameter.OrderByFilter = 1;
				_this.parameter.OrderByType = 1;
				_this.parameter.ExchangeSearchType = -1;

				$('#userNameCard').val('');
				$('#beginTime1').val('');
				$('#endTime1').val('');
				$('#ihTime').val('');

				localStorage.setItem('UserNameCare', '');
				localStorage.setItem('OutBeginDate', '');
				localStorage.setItem('OutEndDate', '');
				localStorage.setItem('InHospatilDate', '');
				localStorage.setItem('HospatilSearchType', 1);
				localStorage.setItem('OrderByFilter', 1);
				localStorage.setItem('OrderByType', 1);
			}
			else if (rtext === '高级') {
				m.isAdvancedQuery = true;
				_this.parameter.HospatilSearchType = 2;

				localStorage.setItem('IntoDay', '');
				localStorage.setItem('ChangeInto', '');
				localStorage.setItem('FeverDay', '');
				localStorage.setItem('HighFeverDay', '');
				localStorage.setItem('ShitDay', '');
				localStorage.setItem('ChildbirthDay', '');
				localStorage.setItem('AfterOperationDay', '');
				localStorage.setItem('TemBegin', '');
				localStorage.setItem('TemEnd', '');
				localStorage.setItem('PainGreater', '');
				localStorage.setItem('PainLess', '');
				localStorage.setItem('HospatilSearchType', 2);

				$('#IntoDay').val('');
				$('#changeInto').val('');
				$('#feverDay').val('');
				$('#highFeverDay').val('');
				$('#shitDay').val('');
				$('#childbirthDay').val('');
				$('#afterOperationDay').val('');
				$('#temBegin').val('');
				$('#temEnd').val('');
				$('#painGreater').val('');
				$('#painLess').val('');
			}
			m.createDom();
			//m.getPatient();
		})
                 
		//查看血糖信息
		$('#SearchXT').click(function () {
		  window.open("http://192.168.14.147:8082/#/outernesting?inSerialId="+onePatient.PatientCode.split(';')[1]+"&prescribeShow=1&isEdit=true");
		})

		//根据患者姓名或者住院号查询患者信息
		$('#btnSearch').click(function () {
			_this.parameter.IsTubeBed = false;
			var patientInfo = $('#userNameCard').val();
			if (patientInfo == '' || patientInfo == undefined || patientInfo == null) {
				_this.parameter.InpatientNo = '';
				_this.parameter.PatientName = '';
			} else {
				localStorage.setItem('UserNameCare', patientInfo);
				if (!isNaN(patientInfo)) {
					_this.parameter.InpatientNo = patientInfo;
				} else {
					_this.parameter.PatientName = patientInfo;
				}
			}
			if (_this.parameter.HospatilSearchType === 1 || _this.parameter.HospatilSearchType === '1') {
				var outbegin = $('#beginTime1').val();
				var outend = $('#endTime1').val();

				localStorage.setItem('InHospatilDate', $('#ihTime').val());
				localStorage.setItem('OutBeginDate', $('#beginTime1').val());
				localStorage.setItem('OutEndDate', $('#endTime1').val());


				_this.parameter.OutBeginDate = outbegin;
				_this.parameter.OutEndDate = outend;
				_this.parameter.InHospatilDate = '';
			} else {
				_this.parameter.OutBeginDate = '';
				_this.parameter.OutEndDate = '';
				_this.parameter.InHospatilDate = $('#ihTime').val();

				localStorage.setItem('InHospatilDate', $('#ihTime').val());
			}
			m.getPatient();
		});

		//根据管床查询患者信息
		$('#btnTubeBed').click(function () {
			_this.parameter.IsTubeBed = true;
			m.getPatient();
		});

		//根据患者姓名或者住院号查询患者信息
		$('#btnVancedSearch').click(function () {
			m.getPatient();
		});

		//根据床位列表升序
		$('#bedasc').click(function () {
			m.orderbyFilter(0);
		});

		//根据床位列表降序
		$('#beddesc').click(function () {
			m.orderbyFilter(1);
		});

		//根据时间列表升序
		$('#dateasc').click(function () {
			m.orderbyFilter(2);
		});

		//根据时间列表降序
		$('#datedesc').click(function () {
			m.orderbyFilter(3);
		});

		function orderbyFilter(val) {

		}
	}

	/**
	 * 
	 * @param {any} val 排序方式（0：床位列表升序；1：床位列表降序；2：时间升序；3：时间降序）
	 */
	m.orderbyFilter = function (val) {
		var _this = this;
		var patientInfo = $('#userNameCard').val();
		if (patientInfo == '' || patientInfo == undefined || patientInfo == null) {
			_this.parameter.InpatientNo = '';
			_this.parameter.PatientName = '';
		} else {
			localStorage.setItem('UserNameCare', patientInfo);
			if (!isNaN(patientInfo)) {
				_this.parameter.InpatientNo = patientInfo;
			} else {
				_this.parameter.PatientName = patientInfo;
			}
		}
		if (_this.parameter.HospatilSearchType === 1 || _this.parameter.HospatilSearchType === '1') {
			var outbegin = $('#beginTime1').val();
			var outend = $('#endTime1').val();

			_this.parameter.OutBeginDate = outbegin;
			_this.parameter.OutEndDate = outend;
			_this.parameter.InHospatilDate = '';
		} else {
			_this.parameter.OutBeginDate = '';
			_this.parameter.OutEndDate = '';
			_this.parameter.InHospatilDate = $("#ihTime").val();
		}

		switch (val) {
			case 0:
				_this.parameter.OrderByFilter = 0;
				_this.parameter.OrderByType = 0;
				break;
			case 1:
				_this.parameter.OrderByFilter = 0;
				_this.parameter.OrderByType = 1;
				break;
			case 2:
				if (_this.parameter.HospatilSearchType == 1) {
					_this.parameter.OrderByFilter = 1;
					_this.parameter.OrderByType = 0;
				} else {
					_this.parameter.OrderByFilter = 2;
					_this.parameter.OrderByType = 0;
				}
				break;
			case 3:
				if (_this.parameter.HospatilSearchType == 1) {
					_this.parameter.OrderByFilter = 1;
					_this.parameter.OrderByType = 1;
				} else {
					_this.parameter.OrderByFilter = 2;
					_this.parameter.OrderByType = 1;
				}
				break;
			default:
				break;
		}

		m.getPatient();
	}

	/*
	 * 获取患者树
	 */
	m.getPatient = function () {
		var _this = this;
		var host = $ajax.DATA_HOST;
		var param = _this.parameter;
		//是否是高级查询
		if (m.isAdvancedQuery != undefined && m.isAdvancedQuery == true) {
			host = $ajax.DOC_HOST;
			var onlyBaby = $('#onlyBaby').prop('checked');

			localStorage.setItem('IntoDay', $('#IntoDay').val());
			localStorage.setItem('ChangeInto', $('#changeInto').val());
			localStorage.setItem('FeverDay', $('#feverDay').val());
			localStorage.setItem('HighFeverDay', $('#highFeverDay').val());
			localStorage.setItem('ShitDay', $('#shitDay').val());
			localStorage.setItem('ChildbirthDay', $('#childbirthDay').val());
			localStorage.setItem('AfterOperationDay', $('#afterOperationDay').val());
			localStorage.setItem('TemBegin', $('#temBegin').val());
			localStorage.setItem('TemEnd', $('#temEnd').val());
			localStorage.setItem('PainGreater', $('#painGreater').val());
			localStorage.setItem('PainLess', $('#painLess').val());

			param = {
				OrgCode: $main.OrgIdOrgId().OrgCode,
				IntoDay: $('#IntoDay').val(),
				ChangeInto: $('#changeInto').val(),
				FeverDay: $('#feverDay').val(),
				HighFeverDay: $('#highFeverDay').val(),
				ShitDay: $('#shitDay').val(),
				ChildbirthDay: $('#childbirthDay').val(),
				AfterOperationDay: $('#afterOperationDay').val(),
				TemBegin: $('#temBegin').val(),
				TemEnd: $('#temEnd').val(),
				PainGreater: $('#painGreater').val(),
				PainLess: $('#painLess').val(),
				IsSearchBaby: onlyBaby,
			}
		}
		else{
			// $('#userNameCard').val(userNameCard);
			// $('#beginTime1').val(outBeginDate);
			// $('#endTime1').val(outEndDate);
			// $('#ihTime').val(inHospatilDate);
			localStorage.setItem('UserNameCare', $('#userNameCard').val());
			localStorage.setItem('InHospatilDate', $('#ihTime').val());
			localStorage.setItem('OutBeginDate', $('#beginTime1').val());
			localStorage.setItem('OutEndDate', $('#endTime1').val());

			param.PatientName = $('#userNameCard').val(); //病人姓名 
			param.InpatientNo = $('#userNameCard').val(); //住院号
			param.OutBeginDate = $('#beginTime1').val();
			param.OutEndDate = $('#endTime1').val();
			param.InHospatilDate = $('#ihTime').val();
		}
		$ajax.request({
			host: host,
			type: 'Post',
			url: '/PatientInfo/GetLeftPatientList',
			data: param,
			callback: function (ret) {
				_this.allPatient = ret.Data;
				m.showList(ret.Data);
			}
		});
	}

	m.showList = function (data) {
		// console.log(data)
		var _this = this;
		var $tag = $('.sicker-list');
		if (data instanceof Array && data.length > 0) {
			localStorage.setItem('OrgPatientData', JSON.stringify(data))
			localStorage.removeItem('CurClickPatientCode')
			var html = '';
			var onePatientCode = localStorage.getItem("onePatientCode")
			var isHave = '';
			if (onePatientCode != '' && onePatientCode != null) {
				onePatientCode = JSON.parse(onePatientCode);
				isHave = data.find(x => x.PatientCode == onePatientCode.PatientCode);
			}
			data.forEach(function (item, index) {
				if (item.BedNo == null) {
					item.BedNo = '(空)'
				}
				if (index == 0) {
					_this.onePatient = item;
					localStorage.setItem('CurClickPatientCode', item.PatientCode)
				}
				if (item.IllnessStatus == 1) {

				}
				switch (item.IllnessStatus) {
					case 0:
						item.Pathosis = item.IllnessStatus;
						item.IllnessStatus = "";
						break;
					case 1:
						item.Pathosis = item.IllnessStatus;
						item.IllnessStatus = "(危)";
						break;
					case 2:
						item.Pathosis = item.IllnessStatus;
						item.IllnessStatus = "(重)";
						break;
					default:
						break;
				}
				var active = '';
				if (isHave != undefined && isHave != '') {
					if (onePatientCode != undefined && onePatientCode != null) {
						if (onePatientCode.PatientCode != '' && onePatientCode.PatientCode != undefined && onePatientCode.PatientCode !=
							null) {
							if (item.PatientCode === onePatientCode.PatientCode) {
								localStorage.setItem('userIndex', index)
							}
						}
					}
				} else {
					localStorage.setItem('userIndex', 0)
					active = index === 0 ? 'active' : '';
				}

				/**计算住院天数 Begin*/
				var inHospatilDay = 0;

				if($ajax.Bestlay_InHospatilDaySource ===  2){
					const currentDate = new Date();
					const currentYear = currentDate.getFullYear();
					const currentMonth = currentDate.getMonth();
					const currentDay = currentDate.getDate();

					// 创建当前时间的零点时间
					const today = new Date(currentYear, currentMonth, currentDay);

					// 创建给定时间戳对应的年月日
					const inHospitalDateObj = new Date(item.InHospatilDate);
					const inHospitalYear = inHospitalDateObj.getFullYear();
					const inHospitalMonth = inHospitalDateObj.getMonth();
					const inHospitalDay = inHospitalDateObj.getDate();

					// 创建给定时间戳对应的零点时间
					const inHospitalDayStart = new Date(inHospitalYear, inHospitalMonth, inHospitalDay);

					// 计算两个日期的差值（以毫秒为单位）
					const differenceInMilliseconds = today - inHospitalDayStart;

					// 转换为天数
					inHospatilDay = differenceInMilliseconds / (1000 * 60 * 60 * 24) + 1;
				}
				else
					inHospatilDay = item.InHospatilDay;

				/**计算住院天数 End*/

				//var active = index === 0 ? 'active' : '';
				var isNew = item.isNew ? '' : 'hide';
				var dengji = "";
				if(item.NurseLevel == -1){
					dengji = "";
				}
				else{
					dengji =item.NurseLevel;
				}
				html += '<li class="' + active + '" data-value=' + item.PatientCode + ' data-index="' + index +
					'" onclick="javascript:$patientBar.chooseItem(\'' + index + '\',this)"><span class="sicker-bed" style="width: 94px;">' + item.BedNo +
					'</span><span class="blue-margin-l-14 sicker-name" style="width: 50px;">' + item.PatientName + '</span><span>'+item.Age+'</span><span style="margin-left:10px;">'+dengji+'</span><span class="is-new ' +
					isNew +
					'">(新)</span><span style="color:#FE5959">' + item.IllnessStatus + '</span><span style="margin-left:4px">'+ inHospatilDay +'天</span></li>'
			});
			$tag.html(html);
			typeof _this.options.afterMounted === 'function' && _this.options.afterMounted();
			const savedScrollTop = sessionStorage.getItem('scrollTop');
			if (savedScrollTop) $('.header-content').scrollTop(savedScrollTop);
		} else {
			$tag.html('暂无数据');
		}
	}

	m.chooseItem = function (i, obj) {
		var listGruop = $('.sicker-list').find('li');
		listGruop.each(function (i, e) {
			$(e).removeClass('active');
		});
		$(obj).addClass('active');

		this.onePatient = this.allPatient[i];
		// console.log(this.onePatient);
		//点击事件回调
		this.options.onclickItem(this.onePatient, obj);
		const currScrollTop = $('.header-content').scrollTop();
		sessionStorage.setItem("scrollTop", currScrollTop);
	}

	m.chooseOne = function (index) {
		var listGruop = $('.sicker-list').find('li');
		listGruop.each(function (i, e) {
			$(e).removeClass('active');
		});
		$(listGruop[index]).addClass('active');
	}

	m.oneItem = function () {
		var data = this.allPatient[0];
		return data;
	}

	w.$patientBar = m;
})(window);
