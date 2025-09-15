$.fn.myplugin = function(){
	var req = false
	$("*[required=required]").each(function(){
		// if ($(this)[0].localName == "input" || $(this)[0].localName == "textarea") {
			if($(this).val() == "" ){
				$(this).closest(".form-group").addClass("has-error").removeClass("has-success")
				$(this).closest(".form-item").addClass("has-error").removeClass("has-success")
				req = true
				return false;
			}
			else{
				$(this).closest(".form-group").addClass("has-success").removeClass("has-error")
				$(this).closest(".form-item").addClass("has-success").removeClass("has-error")
			}
	})
	return req
}

//引用
// if($("body").myplugin()){
// 	return;
// }
// input Select 标签中添加 required="required"属性即可