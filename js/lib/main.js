; (function (w) {
    var m = {}
    m.nurseLevel = ['', '一级护理', '二级护理', '三级护理', '特级护理']

    m.sysMenuCode = {
        Authority: 'a9f87cef-efb1-460e-95ed-bf54a4b502a1',
        NurseWrit: 'c995834d-b123-45e9-a2f4-43c4bc8cc2a4',
    }

    /**
     * 获取上级页面传参
     */
    m.GetRequest = function () {
        var url = location.search //获取url中"?"符后的字串
        var theRequest = new Object()
        if (url.indexOf('?') != -1) {
            var str = url.substr(1)
            strs = str.split('&')
            for (var i = 0; i < strs.length; i++) {
                var keyVal = unescape(strs[i].split('=')[1])
                keyVal = m.decodeUnicode(keyVal)
                theRequest[strs[i].split('=')[0]] = keyVal
            }
        }
        return theRequest
    }
    /**
     * 打开frame页面
     * @param options.el frame页面挂载点
     * @param options.frmFame frame页面名称
     * @param options.url frame页面url
     * @param options.data 传递的参数
     * @returns null
     * @author lsy
     */
    m.OpenFrm = function (options) {
        // var el = options.el;
        var frmFame = options.frmFame
        var url = options.url
        var data = options.data
        var pageParam = ''
        for (i in data) {
            var key = i
            var val
            if (data[i] !== '') {
                val = m.encodeUnicode(String(data[i]))
            } else {
                val = data[i]
            }
            pageParam += key + '=' + val + '&'
        }
        var arr = pageParam.split('')
        arr.splice(arr.length - 1, 1)
        // $(el).attr('src',url+'?frmFame='+frmFame+'&url='+url+'&'+arr.join(''));
        window.location.href = url + '?frmFame=' + frmFame + '&url=' + url + '&' + arr.join('')
    }

    // 转为unicode 编码
    m.encodeUnicode = function (str) {
        var res = []
        for (var i = 0; i < str.length; i++) {
            res[i] = ('00' + str.charCodeAt(i).toString(16)).slice(-4)
        }
        return '\\u' + res.join('\\u')
    }

    // 解码
    m.decodeUnicode = function (str) {
        str = str.replace(/\\/g, '%')
        return unescape(str)
    }

    /**
     * /添加毫秒
     * @param milliseconds
     * author: uking
     * @returns {Date}
     */
    w.Date.prototype.add = function (milliseconds) {
        var m = this.getTime() + milliseconds
        return new Date(m)
    }
    /**
     * 添加秒
     * @param second
     * author: uking
     * @returns {Date}
     */
    w.Date.prototype.addSeconds = function (second) {
        return this.add(second * 1000)
    }
    /**
     * 添加分钟
     * @param minute
     * author: uking
     * @returns {Date}
     */
    w.Date.prototype.addMinutes = function (minute) {
        return this.addSeconds(minute * 60)
    }
    /**
     * 添加小时
     * @param hour
     * author: uking
     * @returns {Date}
     */
    w.Date.prototype.addHours = function (hour) {
        return this.addMinutes(60 * hour)
    }
    /**
     * 添加天
     * @param day
     * author: uking
     * @returns {Date}
     */
    w.Date.prototype.addDays = function (day) {
        return this.addHours(day * 24)
    }
    /**
     * 增加日期格式化方法
     * @param fmt
     * @returns {*}
     */
    w.Date.prototype.format = function (fmt) {
        //author: meizz
        var o = {
            'M+': this.getMonth() + 1, //月份
            'd+': this.getDate(), //日
            'h+': this.getHours(),
            'H+': this.getHours(), //小时
            'm+': this.getMinutes(), //分
            's+': this.getSeconds(), //秒
            'q+': Math.floor((this.getMonth() + 3) / 3), //季度
            S: this.getMilliseconds(), //毫秒
        }
        if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (this.getFullYear() + '').substr(4 - RegExp.$1.length))
        for (var k in o)
            if (new RegExp('(' + k + ')').test(fmt)) fmt = fmt.replace(RegExp.$1, RegExp.$1.length == 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length))
        return fmt
    }
    /**
     * 时间戳转时间
     */
    m.returnDate = function (str, format) {
        if (format == undefined || format == '' || format == ' ') format = 'yyyy-MM-dd hh:mm'
        //var exp = new Date(str);
        //exp = exp.format(format);
        //return exp;
        //获取当前运行环境时间
        var timezone = 8 //目标时区时间，东八区
        var offset_GMT = new Date().getTimezoneOffset() // 本地时间和格林威治的时间差，单位为分钟
        var nowDate = new Date(str).getTime()
        var date = new Date(nowDate + offset_GMT * 60 * 1000 + timezone * 60 * 60 * 1000)
        return date.format(format)
    }
    /**
     * 返回日期为星期几
     * @param date
     * @returns {*}
     * @constructor
     */
    m.WeekDay = function (date) {
        var weekday = new Array(7)
        weekday[0] = '星期天'
        weekday[1] = '星期一'
        weekday[2] = '星期二'
        weekday[3] = '星期三'
        weekday[4] = '星期四'
        weekday[5] = '星期五'
        weekday[6] = '星期六'
        return weekday[date.getDay()]
    }
    m.simpleWeekDay = function (date) {
        var weekday = new Array(7)
        weekday[0] = '周日'
        weekday[1] = '周一'
        weekday[2] = '周二'
        weekday[3] = '周三'
        weekday[4] = '周四'
        weekday[5] = '周五'
        weekday[6] = '周六'
        return weekday[date.getDay()]
    }
    m.alert = function (n) {
        var val = alert(JSON.stringify(n))
        return val
    }
    m.console = function (n) {
        var val = console.log(JSON.stringify(n))
        return val
    }
    m.nextSiblingElem = function (n) {
        var x = n.nextSibling
        while (x && x.nodeType != 1) {
            x = x.nextSibling
        }
        return x
    }

    /**
     * checkbox 选择管理员权限表渲染
     * 实例 manage-add.html manage-edit.html
     */
    m.managerAuthorityCheck = function (data, ele, func) {
        var $ele = $(ele)
        data.forEach(function (element) {
            var thisAuth = element.authority
            var authorityItem = new Array()
            thisAuth.forEach(function (item) {
                var colItem = document.createElement('div')
                var formGroup = document.createElement('div')
                var label = document.createElement('div')

                var checkStatus = item.checked ? 'checked' : ''
                var checkClass = item.checked ? 'text-blue' : ''
                var labelHtml =
                    '<input disabled type="checkbox" ' +
                    checkStatus +
                    ' id=' +
                    item.id +
                    ' />' +
                    '<span class="blue-padded-l-10 ' +
                    checkClass +
                    '" data-id=' +
                    item.id +
                    '>' +
                    item.value +
                    '</span>'

                colItem.classList = 'col-lg-2 col-md-2 col-sm-2 col-xs-2'
                formGroup.classList = 'form-group blue-margin-b-0'
                label.classList = 'blue-margin-b-0 label-item'
                $(label).append(labelHtml)
                $(formGroup).append(label)
                $(colItem).append(formGroup)
                authorityItem.push(colItem)
                $(label).on('click', function () {
                    var checkStatus = $(label).find('input').is(':checked')
                    if (!checkStatus) {
                        $(label).find('input').attr('checked', 'checked')
                        $(label).find('span').addClass('text-blue')
                    } else {
                        $(label).find('input').removeAttr('checked')
                        $(label).find('span').removeClass('text-blue')
                    }
                    var labelArr = {
                        value: item.value,
                        id: item.id,
                    }
                    typeof func === 'function' && func(labelArr, item.value, !checkStatus)
                })
            })
            //渲染一级数组
            var formItem = document.createElement('div')
            var formName = document.createElement('div')
            var formValue = document.createElement('div')
            var row = document.createElement('div')
            formItem.classList = 'form-item'
            formName.classList = 'form-name'
            formValue.classList = 'form-value'
            row.classList = 'row'
            formName.innerHTML = element.name
            //authorityItem.forEach(obj => {

            //    $(row).append(obj);
            //});
            authorityItem.forEach(function (currentValue, index) {
                $(row).append(currentValue)
            })
            $(formValue).append(row)
            $(formItem).append(formName)
            $(formItem).append(formValue)
            $ele.append(formItem)
        })
    }

    m.fullHeight = function () {
        var WinW = document.documentElement.clientHeight || document.body.clientHeight
        var frameHeight = WinW - 51
        $('#webWrapper').css('height', frameHeight + 'px')
    }

    /**
     * 返回当前科室数据
     */
    m.OrgIdOrgId = function () {
        var OrgId = m.getOrgList()
        var thisOrgId = { OrgCode: '' },
            isHave = false
        if (OrgId && OrgId.length > 0) {
            OrgId.forEach(function (item) {
                if (item.active && item.active === 'active') {
                    thisOrgId = item
                    isHave = true
                }
            })
            //    if(!isHave) m.showLogin();
        } else if (
            location.href.split('?')[0] != window.location.origin + '/view/form-wrapperCopy/form-wrapper.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperCopy.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperChildCopy.html'
        ) {
            m.showLogin()
        }

        return thisOrgId
    }

    /**
     * 修改密码
     */
    m.editPsw = function () {
        $.get('../frame-edit-pwd/frame-edit-pwd.html', {}, function (ret) {
            var modalOpt = {
                type: 'normal',
                session: 'text',
                title: '修改密码',
                content: ret,
                toggleModal: false,
            }
            $modal.init(modalOpt, function (obj) {
                if (obj.type === 'comfirm') {
                    editPswPost(obj)
                }
            })
        })
    }

    m.loginOut = function () {
        $ajax.request({
            host: $ajax.LOGIN_HOST,
            type: 'get',
            url: '/api/user/signOut',
            data: {},
            callback: function (ret) {
                if (ret.Status === 1) {
                    m.clearLocalData()
                    $alert.show({
                        type: 'success',
                        text: '已退出登录',
                        positions: 'center',
                        duration: 2000,
                    })
                    setTimeout(function () {
                        m.showLogin();
                    }, 2000)
                }
            },
        })
    }

    /**
     * 获取用户基本缓存
     */
    m.getLocalData = function () {
        var UserInfo = m.getCookie('UserInfo')
        if (UserInfo) {
            return JSON.parse(UserInfo)
        } else {
            return null
        }
    }
    /**
     * 获取系统列表
     */
    m.getSysList = function () {
        var data = m.getCookie('sysList')
        if (data) {
            var _data = JSON.parse(data),
                _reg = /系/,
                isLuanMa = true
            // console.log(_data);
            _data.forEach(function (item) {
                if (_reg.test(item.name)) isLuanMa = false
            })
            if (isLuanMa) {
                var UserInfo = m.getCookie('UserInfo'),
                    token = UserInfo && JSON.parse(UserInfo).Token
                if (!token) m.showLogin()
            }
            return JSON.parse(data)
        } else {
            return null
        }
    }
    /**
     * 获取科室列表
     */
    m.getOrgList = function () {
        var data = m.getCookie('orgList')
        if (data) {
            return JSON.parse(data)
        } else {
            return null
        }
    }

    /**
     * 清除用户所有数据缓存
     */
    m.clearLocalData = function () {
        m.Delcookie('UserInfo')
        m.Delcookie('sysList')
        m.Delcookie('orgList')
    }

    /**
     * 跳转到登录页
     */
    m.showLogin = function () {
        console.log('跳转到登录')
        var _field = window.location.origin
        window.location.href = _field + '/login.html'
    }

    //保存cookie
    //参数：cookie名,cookie值,有效时长(单位：天)
    m.Setcookie = function (name, value) {
        localStorage.setItem(name,value);
        //设置名称为name,值为value的Cookie
        // var expdate = new Date() //初始化时间
        // expdate.setTime(expdate.getTime() + 2 * 24 * 60 * 60 * 1000) //时间单位毫秒
        // document.cookie = name + '=' + value + ';expires=' + expdate.toGMTString() + ';path=/'

        //即document.cookie= name+"="+value+";path=/";  时间默认为当前会话可以不要，但路径要填写，因为JS的默认路径是当前页，如果不填，此cookie只在当前页面生效！
    }

    m.getCookie = function (c_name) {
        var l_cookie = localStorage.getItem(c_name);
        if(l_cookie == undefined || l_cookie == null || l_cookie == "undefined")
            return "";
        else
            return l_cookie;
        //判断document.cookie对象里面是否存有cookie
        // if (document.cookie.length > 0) {
        //     c_start = document.cookie.indexOf(c_name + '=')
        //     //如果document.cookie对象里面有cookie则查找是否有指定的cookie，如果有则返回指定的cookie值，如果没有则返回空字符串
        //     if (c_start != -1) {
        //         c_start = c_start + c_name.length + 1
        //         c_end = document.cookie.indexOf(';', c_start)
        //         if (c_end == -1) c_end = document.cookie.length
        //         return unescape(document.cookie.substring(c_start, c_end))
        //     }
        // }
        // // m.showLogin();
        // return ''
    }

    //参数：cookie名,cookie值,有效时长(单位：天)
    m.Delcookie = function (name) {

        localStorage.setItem(name,"");
        //设置名称为name,值为value的Cookie
        // var expdate = new Date() //初始化时间
        // expdate.setTime(expdate.getTime() - 10000) //时间单位毫秒
        // document.cookie = name + '=v' + ';expires=' + expdate.toGMTString() + ';path=/'

        //即document.cookie= name+"="+value+";path=/";  时间默认为当前会话可以不要，但路径要填写，因为JS的默认路径是当前页，如果不填，此cookie只在当前页面生效！
    }

    /**
     * tab切换
     */
    var TabMenu = function (func, ele) {
        var ele = ele || '.tab-select'
        var _this = this
        _this.tabGroup = $(ele).find('div')
        _this.tabGroup.each(function (i, e) {
            $(e).click(function () {
                _this.tabGroup.removeClass('active')
                $(this).addClass('active')
                typeof func === 'function' && func(i)
            })
        })
    }

    TabMenu.prototype.active = function (i) {
        this.tabGroup.removeClass('active')
        $(this.tabGroup[i]).addClass('active')
    }

    /****************************************************************************************************************
     * **************************************************************************************************************
     * **************************************************************************************************************
     * 系统全局方法
     * 加载导航
     * 加载系统列表(切换系统)
     * 加载科室列表(切换科室)
     * 修改密码
     * 退出登录
     * 用户数据
     */
    m.nav = function (opt, func) {
        var options = {}
        for (var i in opt) {
            options[i] = opt[i]
        }
        var UserName
        if (m.getLocalData()) {
            UserName = m.getLocalData().UserName
        } else if (
            location.href.split('?')[0] != window.location.origin + '/view/form-wrapperCopy/form-wrapper.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperCopy.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperChildCopy.html'
        ) {
            m.showLogin()
            return
        }
        //nav navbar navbar-default nav-blue
        var tag = document.createElement('nav')
        tag.classList = 'navbar navbar-default nav-blue'

        //div container-fluid
        var content = document.createElement('div')
        content.classList = 'container-fluid'

        //branch div navbar-header
        var navbarHeader = document.createElement('div')
        navbarHeader.classList = 'navbar-header'

        //branch div navbar-brand
        var navbarBrand = document.createElement('a')
        navbarBrand.classList = 'navbar-brand'

        //把logo装入branch
        $(navbarBrand).append('<img src="' + options.branch + '" alt="">')

        //把branch装入navbarHeader
        $(navbarHeader).append(navbarBrand)

        //collapse
        var navbarCollapse = document.createElement('div')
        navbarCollapse.classList = 'collapse navbar-collapse'

        //navMenu1  主导航
        var navMenu1 = document.createElement('ul')
        navMenu1.classList = 'nav navbar-nav'

        //系统切换
        m.sysListCheck(navMenu1)

        //主导航渲染
        m.mainNav(options, navMenu1, func)

        //navMenu2  副导航
        var navMenu2 = document.createElement('ul')
        navMenu2.classList = 'nav navbar-nav navbar-right'

        //科室下啦列表.默认选中 缓存中 储存的 选中科室 名称
        m.OrgListCheck(navMenu2)

        //消息通知
        var notice = document.createElement('li')
        var noticeLink = document.createElement('a')
        noticeLink.classList = 'iconfont iconxiaoxitongzhi'
        $(noticeLink).click(function () {
            window.location.href = options.notice.link
        })
        $(notice).append(noticeLink)
        $(navMenu2).append(notice)

        //navMenu2 dropdown	 登陆信息下啦菜单
        var dropdown = document.createElement('li')
        dropdown.classList = 'dropdown'
        $(dropdown).attr('id', 'userImg')

        var html =
            '<a href="#" class="dropdown-toggle" datea-target="#userImg" data-toggle="dropdown" role="button" aria-haspopup="true" aria-expanded="false">' +
            '<div class="user-img inline-text">' +
            '<span class="iconfont iconyonghu"></span>' +
            '</div>' +
            '<span>' +
            UserName +
            '</span>' +
            '</a>' +
            '<ul class="dropdown-menu"></ul>'
        $(dropdown).append(html)
        $(navMenu2).append(dropdown)

        //navMenu2 exist  退出登录
        var exist = document.createElement('li')
        $(exist).append('<a id="exist"><span class="iconfont icontuichu"></span></a>')
        $(navMenu2).append(exist)
        $(exist).click(function () {
            $modal.init(
                {
                    type: 'small',
                    session: 'text',
                    title: '提示',
                    content: '是否退出登录？',
                },
                function (ret) {
                    if (ret.type === 'comfirm') {
                        m.loginOut()
                    }
                }
            )
        })

        //把两个ul菜单 装入 navbarCollapse
        $(navbarCollapse).append(navMenu1)
        $(navbarCollapse).append(navMenu2)

        //把navbarCollapse和navbarHeader装入container-fluid
        $(content).append(navbarHeader)
        $(content).append(navbarCollapse)

        //把container-fluid装入大nav标签
        $(tag).append(content)

        $(options.el).append(tag)

        //渲染成员信息
        m.UserInfoDrop()

        //下拉菜单选择回调函数
        m.selectCallback()
    }

     /**
     * 主导航渲染
     */
    m.mainNav = function (options, tag, func) {
        if (location.href.split("?")[0] != window.location.origin + "/view/form-wrapperCopy/form-wrapper.html" && location.href.split("?")[0] != window.location.origin + "/view/temperature/form-wrapperCopy.html" && location.href.split("?")[0] != window.location.origin + "/view/temperature/form-wrapperChildCopy.html") {

            m.getMenu(function (menus) {
                menus.forEach(function (item) {
                    var li = document.createElement('li');
                    var link = document.createElement('a');
                    if (options.nav === item.Name || (item.subMenus && item.subMenus.length > 0 && options.nav === item.subMenus[0].parentName)) {
                        if (item.NavigateUrl == '/view/form-wrapper/form-wrapper.html') {
						  li.classList = 'huliwenshu active'
						} else {
						  li.classList = 'active'
						}
                    }
					else if (item.NavigateUrl == '/view/form-wrapper/form-wrapper.html') {
						li.classList = 'huliwenshu'
					}
                    link.innerHTML = item.Name;
                    $(link).click(function () {
                        var url = item.NavigateUrl;
                        url = url.replace(/#/g, '?');
                        // location.href = localStorage.getItem("url")+url;
                        location.href = url;
                    });
                    $(li).append(link);
                    $(tag).append(li);
                    if (item.subMenus && item.subMenus.length > 0) {
                        var div = document.createElement('div');
                        div.classList = 'nav-sub';
                        item.subMenus.forEach(function (ele,index) {
                            var link = document.createElement('a');
							if (item.Name=='告知/同意书'||item.Name=='特殊表'||item.Name=='周期性表'||item.Name=='入/出院表'|| item.Name=='评估表' ||item.Name=='交接表')
							{
								link.innerHTML=index+1+'.';
							}
                            link.innerHTML += ele.Name;
                            $(link).click(function () {
                                var url = ele.NavigateUrl;
                                url = url.replace(/#/g, '?');
                                location.href = url;
                            });
                            $(div).append(link);
                        });
                        $(li).append(div);
                    }
                });
                typeof func === 'function' && func(menus);
				m.updateHuLiMenu();
				//  screenAdapter();
            });
        }
    }

    /**
     * 系统切换
     */
    m.sysListCheck = function (tag) {
        //系统选择
        if (
            location.href.split('?')[0] != window.location.origin + '/view/form-wrapperCopy/form-wrapper.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperCopy.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperChildCopy.html'
        ) {
            var sysInfo = m.getSysList()
            m.selectMenu(sysInfo, tag, 'name', 'url', '护理文书系统', 'sysSelect')
        }
    }
    /**
     * 科室切换
     */
    m.OrgListCheck = function (tag) {
        if (
            location.href.split('?')[0] != window.location.origin + '/view/form-wrapperCopy/form-wrapper.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperCopy.html' &&
            location.href.split('?')[0] != window.location.origin + '/view/temperature/form-wrapperChildCopy.html'
        ) {
            var org = m.getOrgList()
            var thisOrgName
            org.forEach(function (item) {
                if (item.active && item.active === 'active') {
                    thisOrgName = item.OrgName
                }
            })
            m.selectMenu(org, tag, 'OrgName', 'OrgCode', thisOrgName, 'orgSelect')
        }
    }

    /**
     * 下拉菜单选择回调函数
     */
    m.selectCallback = function () {
        $('#sysSelect').selectpicker({ width: 125 })
        $('#orgSelect').selectpicker({ width: 90 })

        //切换系统
        $('#sysSelect').on('changed.bs.select', function (e, clickedIndex, isSelected, previousValue) {
            //获取所有页面的url地址
            var sysUrl = m.getSysList()
            console.log(sysUrl)
            //跳转护理文书系统
            window.location.href = sysUrl[clickedIndex - 1].url
        })

        //切换科室
        $('#orgSelect').on('changed.bs.select', function (e, clickedIndex, isSelected, previousValue) {
            // do something...
            var orgList = m.getOrgList()
            orgList.forEach(function (item) {
                item['active'] = ''
            })
            orgList[clickedIndex - 1]['active'] = 'active'

            //存cookie
            m.Setcookie('orgList', JSON.stringify(orgList))
            location.reload()
        })
    }

    /**
     * 渲染成员信息
     */
    m.UserInfoDrop = function () {
        //给下拉菜单添加子列表
        //var userImgOpt = {
        //    el: 'userImg',
        //    list: [{
        //        underLine: false,
        //        name: '修改密码'
        //    }]
        //};
        ////给导航的姓名,初始化 drop 组件
        //new Drop(userImgOpt, function(obj) {
        //    //do someting...
        //    if (obj.name === '修改密码') {
        //        m.editPsw();
        //    }
        //});
    }

    /**
     * 菜单选择
     */
    m.selectMenu = function (source, tag, itemName, itemCode, title, id) {
        //<select class="selectpicker" title="请选择类别"></select>
        var select = document.createElement('select')
        // var sysInfo = m.getLocalData().SystemInfos;
        select.classList = 'selectpicker'
        $(select).attr('title', title)
        $(select).attr('id', id)
        source.forEach(function (item) {
            $(select).append('<option value="' + item[itemCode] + '">' + item[itemName] + '</option>')
        })

        //bootstrap-select组件  选择系统
        var li = document.createElement('li')
        li.classList = 'blue-margin-t-10'
        $(li).append(select)
        $(tag).append(li)
        m.updateHuLiMenu()
    }

    /**
     * 获取菜单权限
     * @returns {newMenusNurseWrit}
     */
    m.getMenu = function (func) {
        $ajax.request({
            host: $ajax.LOGIN_HOST,
            url: '/api/user/getUserInfoByToken',
            type: 'get',
            callback: function (ret) {
                //缓存菜单权限
                var MenusNurseWrit = []

                var sysArr = ret.Data.Data.SystemInfos
                sysArr.forEach(function (item, index) {
                    if (item.Id === m.sysMenuCode['NurseWrit']) {
                        MenusNurseWrit = sysArr[index].Menus
                    }
                })
                // console.log(MenusNurseWrit);
                if (MenusNurseWrit.length === 0) {
                    $alert.show({
                        type: 'error',
                        text: '您没有权限登录系统,请联系管理员分配功能权限',
                        positions: 'center',
                        duration: 2000,
                    })
                    m.showLogin()
                    return
                }

                var newMenusNurseWrit = m.setMenuData(MenusNurseWrit, '00000000-0000-0000-0000-000000000000', m.sysMenuCode['NurseWrit'])
                sessionStorage.setItem('menuList', JSON.stringify(newMenusNurseWrit))
                typeof func === 'function' && func(newMenusNurseWrit)
            },
        })
    }


  // 修改护理文书菜单
  m.updateHuLiMenu = function () {
    setTimeout(() => {
      if ($main && $main.getLocalData()) {
        var menus = JSON.parse(sessionStorage.getItem('menuList'))
        var subMenus =
          menus &&
          menus.filter(
            (el) => el.NavigateUrl === '/view/form-wrapper/form-wrapper.html'
          )
        getHuLiWenShu().then((huli) => {
          subMenus && subMenus[0] && subMenus[0].subMenus && subMenus.forEach((menu, menuIndexndex) => {
            menu.subMenus.forEach((el, index) => {
              let find =
                huli &&
                huli.find(
                  (ele) => 
                    el.NavigateUrl.indexOf(ele.TableName.split('.')[1].trim()) >= 0 ||
                    (ele.TableName === 'dbo.NurseRecords' && el.NavigateUrl.indexOf('hlws') >= 0)||
					(ele.TableName === 'dbo.NurseRecords' && el.NavigateUrl.indexOf('crltj') >= 0)
                )
              if (!find && $('.huliwenshu .nav-sub')[menuIndexndex] && $('.huliwenshu .nav-sub')[menuIndexndex].children[index])
                $('.huliwenshu .nav-sub')[menuIndexndex].children[index].innerHTML = parseInt(index + parseInt(1)) + '.' + el.Name
              if (find && $('.huliwenshu .nav-sub')[menuIndexndex] && $('.huliwenshu .nav-sub')[menuIndexndex].children[index])
                $('.huliwenshu .nav-sub')[menuIndexndex].children[index].innerHTML =
                  '<div><svg t="1650938684613" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2075" width="18" height="18"><path d="M781.186088 616.031873q17.338645 80.573705 30.59761 145.848606 6.119522 27.537849 11.219124 55.075697t9.689243 49.976096 7.649402 38.247012 4.079681 19.888446q3.059761 20.398406-9.179283 27.027888t-27.537849 6.629482q-5.099602 0-14.788845-3.569721t-14.788845-5.609562l-266.199203-155.027888q-72.414343 42.836653-131.569721 76.494024-25.498008 14.278884-50.486056 28.557769t-45.386454 26.517928-35.187251 20.398406-19.888446 10.199203q-10.199203 5.099602-20.908367 3.569721t-19.378486-7.649402-12.749004-14.788845-2.039841-17.848606q1.01992-4.079681 5.099602-19.888446t9.179283-37.737052 11.729084-48.446215 13.768924-54.055777q15.298805-63.23506 34.677291-142.788845-60.175299-52.015936-108.111554-92.812749-20.398406-17.338645-40.286853-34.167331t-35.697211-30.59761-26.007968-22.438247-11.219124-9.689243q-12.239044-11.219124-20.908367-24.988048t-6.629482-28.047809 11.219124-22.438247 20.398406-10.199203l315.155378-28.557769 117.290837-273.338645q6.119522-16.318725 17.338645-28.047809t30.59761-11.729084q10.199203 0 17.848606 4.589641t12.749004 10.709163 8.669323 12.239044 5.609562 10.199203l114.231076 273.338645 315.155378 29.577689q20.398406 5.099602 28.557769 12.239044t8.159363 22.438247q0 14.278884-8.669323 24.988048t-21.928287 26.007968z" p-id="2076" fill="#ff0000"></path></svg>&nbsp;' +
                  parseInt(index + parseInt(1)) + '.' + el.Name +
                  '</div>'
            })
          })
        })
      } else {
        m.updateHuLiMenu()
      }
    })
  }

    // 护理文书
    getHuLiWenShu = function () {
        console.log("菜单进来多少次？");
        return new Promise((resolve) => {
            let url = '/api/FormIdentification/GetIdentificationByCode?patientCode=' + sessionStorage.getItem('PatientCode') + '&orgCode=' + $main.OrgIdOrgId().OrgCode;
            $ajax.request({
                host: $ajax.DOC_HOST,
                type: 'get',
                url: url,
                callback: function (ret) {
                    resolve(ret.Data || [])
                },
            })
        })
    }

    m.setMenuData = function (data, pid, sysId) {
        //遍历护理文书菜单数据,把菜单按照一级二级,组装成二维数组
        var newMenus = new Array()
        data.forEach(function (item, index) {
            if (item.ParentId === pid && item.SystemId === sysId) {
                newMenus.push(item)
                item['subMenus'] = []
                data.forEach(function (e) {
                    if (e.ParentId === item.Id) {
                        item['parentName'] = item.Name
                        item['subMenus'].push(e)
                    }
                })
            }
        })
        return newMenus
    }

    /**
     * 菜单管理权限
     */
    var GetAuthority = function (name, menus) {
        var _this = this
        _this.MenuItem = []
        _this.MenuArr = []
        _this.tabMenu

        var menuName = ['检验检查', '医嘱执行', '病区管理', '系统设置', '护理知识库', '护理事件']
        var MenuGroup = [
            {
                examine: './inspection-test-form.html',
                checkout: './inspection-view-form.html',
            },
            {
                bedCard: './bedCard.html',
                Wristband: './Wristband.html',
                doctorOrderForm: './doctorOrderForm.html',
                doctorOrderFormNew: './doctorOrderFormNew.html',
                doctorOrderFormNewTemporary: './doctorOrderFormNewTemporary.html',
                doctorOrder: './doctorOrder.html',
                nurseWatchList: '../doctorOrder/nurseWatchList.html',
                nurseRoomWatchList: '../doctorOrder/nurseWatchRoomList.html',
                syWatchList: '../doctorOrder/syWatchList.html',
                transferOperation: '../doctorOrder/transferOperation.html',
                bottlelabel: '../doctorOrder/bottlelabel.html',
                bottlelabelNew: './bottlelabelNew.html',
                bottlelabelPiLiang: '../doctorOrder/bottlelabelPiLiang.html',
				doctorOrderNew:'./doctorOrderNew.html',
				doctorOrderNewSkin:'./doctorOrderNewSkin.html',
            },
            {
                NursingLevel: './NursingLevel.html',
                LeaveHospital: './LeaveHospital.html',
                allergy: './allergy.html',
                doctorOrder: './doctorOrder.html',
                fallRiskQuery: './fallRiskQuery.html',
                strDamReport: './strDamReport.html',
                ylxssReport: './ylxssReport.html',
                yuQiylxssReport: './yuQiylxssReport.html',
                ineviStressInjury: './ineviStressInjury.html',
                nurseWatchList: '../doctorOrder/nurseWatchList.html',
                nurseRoomWatchList: '../doctorOrder/nurseWatchRoomList.html',
                syWatchList: '../doctorOrder/syWatchList.html',
                transferOperation: '../doctorOrder/transferOperation.html',
                ReEvaluation: './ReEvaluation.html',
                PatientForm: './PatientForm',
                HighRiskQuery: './HighRiskQuery.html',
            },
            {
                seetting0: './setting-0.html',
                setting1: './setting-1.html',
                setting2: './setting-2.html',
                setting3: './setting-3.html',
                setting4: '../SystemSetup/list.html',
                setting5: './WristbandTemplate.html',
                setting6: './orgFormUnion.html',
                setting7: './temRuleTips.html',
                setting8: './setting-8.html',
                setting9: './headNurse.html',
                setting10: './heatVolumeObject.html',
                setting11: './setting-11.html',
                setting12: './orgExInfo.html',
            },
            {
                nursePlanMaintain: './nursePlanMaintain.html',
                nursePlanSingle: './nursePlanSingle.html',
                nursePlan: './nursePlan.html',
            },
            {
                operation: './form-operation-list.html',
                exchangeOrg: './form-exchangeOrg-list.html',
                delivery: './form-delivery-list.html',
            },
        ]

        var menuIndex = menuName.indexOf(name)
        _this.MenuArr = MenuGroup[menuIndex]

        var Menus = menus
        if (Menus == undefined || Menus == null || (Menus instanceof Array && Menus.length === 0)) {
            // $main.showLogin();
            return
        }
        Menus.forEach(function (item) {
            if (item.Name === name) {
                _this.MenuItem = item.subMenus
            }
        })

        _this.init()
    }

    GetAuthority.prototype.init = function () {
        if (this.MenuItem.length > 0) {
            //console.log(this.MenuItem);
            this.MenuItem.forEach(function (item, index) {
                //二级菜单关键字
                var pageKeyWord = item.NavigateUrl.split('#')[1]
                //二级菜单名称
                var PageName = item.Name

                var html = '<div data-type="' + pageKeyWord + '" data-index="' + index + '">' + PageName + '</div>'

                $('#menuTab').append(html)
            })
        } else {
            console.log('没有该功能权限,如需请联系管理员')
        }

        this.tabInit()
    }

    GetAuthority.prototype.tabInit = function () {
        var _this = this
        var listGroup = $('#menuTab').find('div')
        this.tabMenu = new TabMenu(function (i) {
            var thisType = $(listGroup[i]).attr('data-type')
            _this.componentsShow(thisType)
            _this.thisType = thisType
            var thisIndex = _this.returnThisIndex(thisType)
            _this.thisIndex = thisIndex
        }, '#menuTab')
        this.tabActive()
    }

    GetAuthority.prototype.tabActive = function () {
        var url = location.href
        var param = url.split('?')[1] ? url.split('?')[1] : this.MenuItem[0].NavigateUrl.split('#')[1]
        var thisIndex = this.returnThisIndex(param)
        this.tabMenu.active(thisIndex)
        this.componentsShow(param)
        this.thisIndex = thisIndex
        this.thisType = param
    }

    GetAuthority.prototype.returnThisIndex = function (type) {
        var item = $('#menuTab').find('div[data-type="' + type + '"]')
        var thisIndex = $(item).attr('data-index')
        return thisIndex
    }

    GetAuthority.prototype.componentsShow = function (type) {
        if (this.MenuArr.hasOwnProperty(type)) {
            this.getHtml(this.MenuArr[type])
        } else {
            return false
        }
    }

    GetAuthority.prototype.getHtml = function (url) {
        $.get(url, {}, function (ret) {
            //console.log(ret);

            $('#componentWrapper').html(ret)
        })
    }

    //处理键盘事件 禁止后退键（Backspace）密码或单行、多行文本框除外
    function banBackSpace(e) {
        var ev = e || window.event //获取event对象
        var obj = ev.target || ev.srcElement //获取事件源

        var t = obj.type || obj.getAttribute('type') //获取事件源类型

        //获取作为判断条件的事件类型
        var vReadOnly = obj.getAttribute('readonly')
        var vEnabled = obj.getAttribute('enabled')
        //处理null值情况
        vReadOnly = vReadOnly == null ? false : vReadOnly
        vEnabled = vEnabled == null ? true : vEnabled

        //当敲Backspace键时，事件源类型为密码或单行、多行文本的，
        //并且readonly属性为true或enabled属性为false的，则退格键失效
        //console.log('keyCode'+ev.keyCode+';  事件源类型：'+t+';  vReadOnly'+vReadOnly+';  vEnabled'+vEnabled);
        var flag1 = ev.keyCode == 8 && (t == 'password' || t == 'text' || t == 'textarea') && (vReadOnly == true || vEnabled != true) ? true : false

        //当敲Backspace键时，事件源类型非密码或单行、多行文本的，则退格键失效
        var flag2 = (ev.keyCode === 45 || ev.keyCode == 8) && t != 'password' && t != 'text' && t != 'textarea' ? true : false
        //屏蔽insert键 ev.keyCode === 45

        //判断
        if (flag2) {
            return false
        }
        if (flag1) {
            return false
        }
    }

    //禁止后退键 作用于Firefox、Opera
    document.onkeypress = banBackSpace
    //禁止后退键  作用于IE、Chrome
    document.onkeydown = banBackSpace

    w.GetAuthority = GetAuthority
    w.TabMenu = TabMenu
    w.banBackSpace = banBackSpace
    w.$main = m
})(window)

$(function () {
    var userInfo = $main.getCookie('UserInfo');//判断是否登录
    if (userInfo) {
        var t = setInterval(function () {

            var wg_my_current = new Date();
            var wg_my_hours = wg_my_current.getHours();
            var wg_my_minutes = wg_my_current.getMinutes();

            var isAfter830 = wg_my_hours > 8 || (wg_my_hours === 8 && wg_my_minutes >= 30);

            console.log("当前计算的系统时间：",wg_my_hours,wg_my_minutes, isAfter830);

            $(".messageinfo_show_div").remove();
            if ($(".blue_message_info").val() == undefined && isAfter830) {
                $("body").append('<div class="messageinfo_show_div" style="position: fixed;right: 30px; bottom: 5px; width: 500px; border: 1px solid #aaa; z-index: 9999; padding: 2px;"><div style="z-index: 10000; position: fixed; right: 40px; bottom: 136px; border: solid 1px red; padding: 0px 4px;" onclick="messageClose()"><a title="关闭" href="javascript:" style="color: red; outline: none;">X</span></div><iframe src="/view/Sensitivity/messageInfo.html" width="494px" frameborder="0"></iframe></div>');
                $(".messageinfo_show_div").hide();
            }
        }, 60000);
    }
})

function messageClose() {
    $('.messageinfo_show_div').hide()
}
