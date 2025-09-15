(function(w) {
    var m = {},
    protocol = 'http://';
    m.DATA_HOST = 1;
    m.LOGIN_HOST = 2;
    m.DOC_HOST = 3;
    m.Dic_HOST = 2;
    m.SortType = 1;`//1升序；2降序`
    /*
     *
     */
    m.config = {
        BLUE_APP_KEY: '',
        BLUE_API_URL: protocol + '139.9.249.232:5000/auth', //API接口地址
        BLUE_IMGHOST_URL: protocol + '118.126.108.57:5678/auth/fileDocument/', //图片地址
    };

    /*
     *数据中心接口访问配置
     */
    m.configDataCenter = {
        BLUE_API_URL: protocol + '139.9.249.232:8090', //API接口地址
        BLUE_IMGHOST_URL: protocol + '139.9.249.232:8090/auth/fileDocument/', //图片地址
        BLUE_InHospatilDate: 3, //入院3天显示‘新’
    }

    /*
     *护理文书接口访问配置
     */
    m.configNurseDocment = {
        BLUE_API_URL: protocol + '139.9.249.232:8094', //API接口地址 139.9.249.232:
        BLUE_IMGHOST_URL: protocol + 'a.Composite.com:8080/auth/fileDocument/', //图片地址
    }

    /*
     *
     */
    m.configNDocmentMs = {
        BLUE_API_URL: protocol + '192.168.0.115:8000', //API接口地址
        BLUE_IMGHOST_URL: protocol + '192.168.0.115:8000/auth/fileDocument/', //图片地址

        BLUE_SERVER_TEL: '028-8888888', //客服电话
        BLUE_SERVER_NAME: '成都护美科技有限公司' //项目名称
    }
    m.hosts = ['', m.configDataCenter, m.config, m.configNurseDocment, m.configNDocmentMs];

    /*
     * ajax
     */
    m.request = function(options) {

        $loading.init();
        //请求方式
        var type = options.type || 'get';
        //提交数据
        var data = options.type === 'get' ? {} : options.data;
        //请求地址
        var url = options.url;
        //请求成功回调
        var callback = null;
        //请求token
        var token;
        //host
        var host = options.host || 1;

        if ($main.getLocalData()) {
            token = $main.getLocalData().Token;
        } else {
            token = '';
        }

        if (options.callback && typeof options.callback === 'function') {
            callback = options.callback;
        }

        if (!url) {
            $loading.hide();
            throw new Error('请求地址不能为空');
        }

        var success = function(ret) {
            $loading.hide();
            if (ret.Status === 1) {
                callback(ret);
            } else {
                $('#failMsg') && $('#failMsg').html(ret.Message);
                $alert.show({
                    type: "error",
                    text: ret.Message,
                    positions: "center",
                    duration: 2000
                });
            }
        };

        var fail = function(err) {
            $loading.hide();
        };

        $.ajax({
            type: type,
            url: m.hosts[host].BLUE_API_URL + url,
            mode: 'cors',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                token: token
            },
            data: JSON.stringify(data),
            dataType: "json",
            success: success,
            error: fail
        });
    }


    // /*
    //  *数据中心ajax
    //  */
    // m.requestDataCenter = function(options) {
    // 	$loading.init();
    // 	//请求方式
    // 	var type = options.type || 'get';
    // 	//提交数据
    // 	var data = options.type === 'get' ? {} : options.data;
    // 	//请求地址
    // 	var url = options.url;
    // 	//请求成功回调
    // 	var callback = null;

    // 	//同步与异步
    // 	var asyncflag = options.async || false;
    // 	//请求token
    // 	var token;

    // 	if ($main.getLocalData()) {
    // 		token = $main.getLocalData().Token;
    // 	} else {
    // 		token = '';
    // 	}

    // 	if (options.callback && typeof options.callback === 'function') {
    // 		callback = options.callback;
    // 	}

    // 	if (!url) {
    // 		$loading.hide();
    // 		throw new Error('请求地址不能为空');
    // 	}

    // 	var success = function(ret) {
    // 		$loading.hide();
    // 		if (ret.Status === 1) {
    // 			callback(ret);
    // 		} else {
    // 			$('#failMsg') && $('#failMsg').html(ret.Message);
    // 			console.log(ret.Message)
    // 			$alert.show({
    // 				type: "error",
    // 				text: ret.Message,
    // 				positions: "center",
    // 				duration: 2000
    // 			});
    // 		}
    // 	};

    // 	var fail = function(err) {
    // 		$loading.hide();
    // 		console.log(new Error(JSON.stringify(err)));
    // 	};

    // 	console.log('==请求参数 ' + JSON.stringify(data));

    // 	$.ajax({
    // 		type: type,
    // 		url: m.configDataCenter.BLUE_API_URL + url,
    // 		mode: 'cors',
    // 		credentials: 'include',
    // 		headers: {
    // 			'Content-Type': 'application/json; charset=utf-8',
    // 			token: token
    // 		},
    // 		async: asyncflag,
    // 		data: JSON.stringify(data),
    // 		dataType: "json",
    // 		success: success,
    // 		error: fail
    // 	});
    // }


    // /*
    //  *护理文书ajax
    //  */
    // m.requestNurseDocment = function(options) {
    // 	$loading.init();
    // 	//请求方式
    // 	var type = options.type || 'get';
    // 	//提交数据
    // 	var data = options.type === 'get' ? {} : options.data;
    // 	//请求地址
    // 	var url = options.url;
    // 	//请求成功回调
    // 	var callback = null;
    // 	//请求token
    // 	var token;

    // 	if ($main.getLocalData()) {
    // 		token = $main.getLocalData().Token;
    // 	} else {
    // 		token = '';
    // 	}

    // 	if (options.callback && typeof options.callback === 'function') {
    // 		callback = options.callback;
    // 	}

    // 	if (!url) {
    // 		$loading.hide();
    // 		throw new Error('请求地址不能为空');
    // 	}

    // 	var success = function(ret) {
    // 		$loading.hide();
    // 		if (ret.Status === 1) {
    // 			callback(ret);
    // 		} else {
    // 			$('#failMsg') && $('#failMsg').html(ret.Message);
    // 			console.log(ret.Message)
    // 			$alert.show({
    // 				type: "error",
    // 				text: ret.Message,
    // 				positions: "center",
    // 				duration: 2000
    // 			});
    // 		}
    // 	};

    // 	var fail = function(err) {
    // 		$loading.hide();
    // 		console.log(new Error(JSON.stringify(err)));
    // 	};

    // 	console.log('==请求参数 ' + JSON.stringify(data));

    // 	$.ajax({
    // 		type: type,
    // 		url: $ajax.configNurseDocment.BLUE_API_URL + url,
    // 		mode: 'cors',
    // 		credentials: 'include',
    // 		headers: {
    // 			'Content-Type': 'application/json; charset=utf-8',
    // 			token: token
    // 		},
    // 		data: JSON.stringify(data),
    // 		dataType: "json",
    // 		success: success,
    // 		error: fail
    // 	});
    // }


    // /**
    //  * ajax
    //  */
    // m.requestconfigNDocmentMs = function(options) {
    // 	$loading.init();
    // 	//请求方式
    // 	var type = options.type || 'get';
    // 	//提交数据
    // 	var data = options.type === 'get' ? {} : options.data;
    // 	//请求地址
    // 	var url = options.url;
    // 	//请求成功回调
    // 	var callback = null;
    // 	//请求token
    // 	var token;

    // 	if ($main.getLocalData()) {
    // 		token = $main.getLocalData().Token;
    // 	} else {
    // 		token = '';
    // 	}

    // 	if (options.callback && typeof options.callback === 'function') {
    // 		callback = options.callback;
    // 	}

    // 	if (!url) {
    // 		$loading.hide();
    // 		throw new Error('请求地址不能为空');
    // 	}

    // 	var success = function(ret) {
    // 		$loading.hide();
    // 		if (ret.Status === 1) {
    // 			callback(ret);
    // 		} else {
    // 			$('#failMsg') && $('#failMsg').html(ret.Message);
    // 			console.log(ret.Message)
    // 			$alert.show({
    // 				type: "error",
    // 				text: ret.Message,
    // 				positions: "center",
    // 				duration: 2000
    // 			});
    // 		}
    // 	};

    // 	var fail = function(err) {
    // 		$loading.hide();
    // 		console.log(new Error(JSON.stringify(err)));
    // 	};

    // 	console.log('==请求参数 ' + JSON.stringify(data));

    // 	$.ajax({
    // 		type: type,
    // 		url: $ajax.configNDocmentMs.BLUE_API_URL + url,
    // 		mode: 'cors',
    // 		credentials: 'include',
    // 		headers: {
    // 			'Content-Type': 'application/json; charset=utf-8',
    // 			token: token
    // 		},
    // 		data: JSON.stringify(data),
    // 		dataType: "json",
    // 		success: success,
    // 		error: fail
    // 	});
    // }
    w.$ajax = m;
})(window);