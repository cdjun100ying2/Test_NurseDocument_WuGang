(function(w) {
	m = {};

	m.init = function(ret, func) {
		/**
		 * 基础数据
		 */
		var UserInfo = {
			//登陆用户名
			LoginName: ret.Data.LoginName,
			//手机号                  
			MobilePhone: ret.Data.MobilePhone,
			//token                   
			Token: ret.Data.Token,
			//用户唯一识别码        
			UserCode: ret.Data.UserCode,
			//用户昵称               
			UserName: ret.Data.UserName,
			//HisUserId
			Id: ret.Data.Id,
			//操作员类型（-1：其他；0：护士；1：医生）
			UserType: ret.Data.UserType
		};
		//存cookie
		$main.Setcookie('UserInfo', JSON.stringify(UserInfo));

		/**
		 * 所有系统列表
		 */
		var sysUrl = [];

		var sysArr = ret.Data.SystemInfos;
		//console.log('存入cookie里面的系统信息：' + JSON.stringify(sysArr))
		if (sysArr.length > 0) {
			sysArr.forEach(function(item, index) {
				//添加当前用户的所有系统
				MenusAllSystemInfo = sysArr[index].Menus;
				if (item.Code.indexOf('New') != -1) {
					sysUrl.push({
						name: sysArr[index].Name,
						url: `${item.Url}&userCode=${UserInfo.LoginName}`
					});
				}
				//已启用的系统才加载
				else if (item.IsOpen) {
					sysUrl.push({
						name: sysArr[index].Name,
						url: item.Url
					});
				}
			});
		} else {
			$alert.show({
				type: "error",
				text: "无此系统登录权限",
				positions: "center",
				duration: 3000
			});
			return;
		}
		//存cookie
		$main.Setcookie('sysList', JSON.stringify(sysUrl));

		/**
		 * 该成员下的所有科室
		 */
		var Organization = ret.Data.Organization;
		if (Organization.length > 0 && Organization[0] instanceof Object) {
			$main.Setcookie('orgInfo', JSON.stringify(Organization[0]));
			Organization[0]['active'] = 'active';
			var hisOrgCode = localStorage.getItem('HisOrgCode');
			if (hisOrgCode != '' && hisOrgCode != undefined) {
				let changeIndex = Organization.findIndex((value, index, array) => {
					return value.OrgCode == hisOrgCode;
				})
				if(changeIndex < 0){
					Organization.push({
						OrgCode:hisOrgCode,
						OrgName:'会诊科室'
					});
					changeIndex = Organization.length - 1;
				}
				$main.Setcookie('orgInfo', JSON.stringify(Organization[changeIndex]));
				Organization[changeIndex]['active'] = 'active';
			}
		} else {
			$alert.show({
				type: "error",
				text: "科室信息缺失",
				positions: "center",
				duration: 3000
			});
			return;
		}

		//存cookie
		$main.Setcookie('orgList', JSON.stringify(Organization));

		/**
		 * 判断基本数据是否存在
		 */
		if (sysUrl.length === 0) {
			$alert.show({
				type: "error",
				text: "无此系统登录权限",
				positions: "center",
				duration: 3000
			});
			return;
		}
		if (Organization.length === 0) {
			$alert.show({
				type: "error",
				text: "科室信息缺失",
				positions: "center",
				duration: 3000
			});
			return;
		}

		/**
		 * 回调函数
		 */
		typeof func === 'function' && func();
	}

	w.$auth = m;
})(window)
