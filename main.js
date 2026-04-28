"use strict";

var game;

var ready =function(){
	var canvas=document.getElementById("myCanvas");
	game=GameMy.createNew(canvas);
	game.loadImg("rabbit","./img/rabbit.jpg");
	game.loadImg("other","./img/other.jpg");
	game.loadImg("animals","./img/animals.jpg");
	console.log("DOMContentLoaded finish");
};

var start =function(){
	console.log("DOMContentLoaded complete finish");
	// 加载保存的设置
	var settings=game.loadSettings();
	// 应用保存的主题
	if(settings && settings.theme){
		game.setTheme(settings.theme);
	}
	// 显示开始菜单
	game.showStartScreen();
	// 开始游戏主循环
	setTimeout(game.tick, 100);
}

document.addEventListener('DOMContentLoaded', ready);
window.addEventListener('load', start);