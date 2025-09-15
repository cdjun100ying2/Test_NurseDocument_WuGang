var isClick = false //是否选中时间
$(document).on('click', 'input[inputType=date]', function() {
	
	var timeStatus = false;
	//如果有此属性,则舒适化日历的时候,默认选中时间为该属性的日期,否则为空,显示当前时间
	var date = $(this).attr('input-date') || '';
	if ($(this).attr('input-time') == 'true') {
		timeStatus = true;
	}
	$(this).addClass("inpDate");
	$calendar.init(date, function(param) {
		if (!timeStatus) {
			var date = new Date(param.date);
			var month
			var day
			if (date.getMonth() + 1 < 10) {
				month = "0" + (date.getMonth() + 1)
			} else {
				month = date.getMonth() + 1
			}
			if (date.getDate() < 10) {
				day = "0" + date.getDate()
			} else {
				day = date.getDate()
			}
			var inpDate = date.getFullYear() + "-" + month + "-" + day;
			$(".inpDate").attr('input-date',inpDate);
			$(".inpDate").val(inpDate).removeClass("inpDate");
			$(".calendar-wrapper").hide();
			calendarCallback(param); 
			
		} else {
			var inpDate = param;
			$(".inpDate").val(inpDate).removeClass("inpDate");
			$(".calendar-wrapper").hide();
			calendarCallback(param); 
		}
	}, timeStatus);
	$(".calendar-wrapper").show()
	var left = $(this).offset().left
	var top = $(this).offset().top
	var height = $(this).height()
	$(".calendar-wrapper").css({
		"position": "absolute",
		"left": left + "px",
		"top": height + top + 15 + "px"
	})
	mouseOut()
})

function mouseOut() {
	$(".calendar-wrapper").mouseover(function() {
		var className = $(".cal-footer").attr("class").split(" ")[1]
		$(this).show()
		// if (className === undefined) {
		// 	console.log("sad")
		// 	
		// }
	});
	$(".calendar-wrapper").mouseout(function() {
		$(this).hide()
	});
}

$(document).on('click',".date-item",function(){
	$(".calendar-wrapper").off("mouseout")
})

// $("body").click(function(){
// 	$(".calendar-wrapper").hide()
// 	event.stopPropagation();
// })
//日期格式  inputType="date" 必填
// <div class="form-group">
// 	<label for="selectWrapper">开始</label>
// 	<input type="text" inputType="date" class="form-control" aria-describedby="basic-addon1" placeholder="请选择日期">
// </div>
