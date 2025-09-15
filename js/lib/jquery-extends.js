/**
 * jQuery bindEntity
 * */
(function ($) {
    // form: Jquery Object
    function buildEntity(form) {
        var obj = {};
        form.find("[title]").each(function () {
            var name = $(this).attr("title");
            var names = name.split(".");
            var temp;
            var val;
            if ($(this).attr("type") == "checkbox"
                || $(this).attr("type") == "radio") {
                if ($(this).prop("checked")) {
                    val = $(this).val();
                }
            } else {
                var val=$.trim($(this).val())=="请选择"?"":$.trim($(this).val());
                // val = $.trim($(this).val());
            }
            if (val == "" || val == "undefined") {
                if ($(this).attr("leipiplugins") == "radios" || $(this).attr("leipiplugins") == "checkboxs") {
                    $(this).find('input').each(function () {
                        if ($(this).prop("checked")) {
                            val = val + "," + $(this).attr("value");
                        }
                    });
                    val = val.substring(1, val.length);
                }                
            }
            
            if (names.length > 1) {
                for (var i = 0; i < names.length; i++) {
                    if (temp) {
                        if (!temp[names[i]]) {
                            if (i == (names.length - 1)) temp[names[i]] = val;
                            else temp[names[i]] = {}
                        }
                        temp = temp[names[i]];
                    } else {
                        if (!obj[names[i]]) {
                            if (i == (names.length - 1)) obj[names[i]] = val;
                            else obj[names[i]] = {}
                        }
                        temp = obj[names[i]]
                    }
                }
            } else {
                obj[name] = val;
            }
        });
        return obj;
    }

    function buildNormalEntity(form) {
        var obj = {};
        form.find("[name]").each(function () {
            var name = $(this).attr("name");

            var names = name.split(".");
            var temp;
            var val;
            if ($(this).attr("type") == "checkbox"
                || $(this).attr("type") == "radio") {
                if ($(this).attr("type") == "checkbox") {
                    var len = $("input[name=" + names + "]").length;
                    for (var check = 0; check < len; check++) {
                        if ($("input[name=" + names + "]").eq(check).is(":checked")) {
                            if (val !== undefined) {
                                val = val + "," + $("input[name=" + names + "]").eq(check).val();
                            } else {
                                val = $("input[name=" + names + "]").eq(check).val();
                            }
                        }
                    }
                } else {
                    if ($(this).prop("checked")) {
                        val = $(this).val();
                    }
                }
            } else {
                val = $.trim($(this).val());
            }

            if (names.length > 1) {
                for (var i = 0; i < names.length; i++) {
                    if (temp) {
                        if (!temp[names[i]]) {
                            if (i == (names.length - 1)) temp[names[i]] = val;
                            else temp[names[i]] = {}
                        }
                        temp = temp[names[i]];
                    } else {
                        if (!obj[names[i]]) {
                            if (i == (names.length - 1)) obj[names[i]] = val;
                            else obj[names[i]] = {}
                        }
                        temp = obj[names[i]]
                    }
                }
            } else {
                obj[name] = val;
            }
        });
        return obj;
    }
    $.buildEntity = buildEntity;
    $.buildNormalEntity = buildNormalEntity;
})(jQuery);