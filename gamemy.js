"use strict";



var SprBck={
	createNew:function(gmeTmp, imgMrk){
		var gme=gmeTmp;
		var _this=Sprite.createNew(gme, imgMrk);
		var tickPar=_this.tick;
		var wEdge=5;
		_this.tick=function(){
			var ctx=gme.ctx;
			ctx.drawImage(_this.img, 0, 0, ctx.canvas.width, wEdge);//top
			ctx.drawImage(_this.img, 0, ctx.canvas.height-wEdge, ctx.canvas.width, wEdge);//bottom
			ctx.drawImage(_this.img, 0, 0, wEdge, ctx.canvas.height);//left
			ctx.drawImage(_this.img, ctx.canvas.width-wEdge, 0, wEdge, ctx.canvas.height);//r
			//console.log("spriteMy tick");
		};

		_this.onClck=function(){
			//console.log("sprBck is clicked.")
		}

		return _this;
	}
};

var SprPthLne={
	createNew:function(gmeTmp, imgMrk){
		var gme=gmeTmp;
		var _this=Sprite.createNew(gme, imgMrk);
		var tickPar=_this.tick;
		var elapse=0;
		_this.pLst=[];
		_this.sprLst=[];
		_this.tick=function(){
			var ctx=gme.ctx;
			var pLst=_this.pLst
			ctx.lineWidth=5;
			ctx.strokeStyle='orange';
			if(pLst.length>0){
				ctx.beginPath();
				ctx.moveTo(pLst[0][0], pLst[0][1]);
			
				for(let i=1;i<pLst.length;i++){
					var p=pLst[i];
					ctx.lineTo(p[0], p[1]);
				}
				ctx.stroke();
				elapse++;
				if(elapse>10){
					elapse=0;
					_this.pLst.splice(0,_this.pLst.length);
					_this.sprLst[0].shown=false;
					_this.sprLst[1].shown=false;
					_this.sprLst.splice(0,_this.sprLst.length);

				}
			}
		};

		return _this;
	}
};

var SprBox={
	createNew:function(gmeTmp, imgMrk){
		var gme=gmeTmp;
		var _this=Sprite.createNew(gme, imgMrk);
		var tickPar=_this.tick;
		_this.mrk=0;//当前方格的标识，如果两格的标识相同，就表示它们的图案相同
		_this.rInd=0;//row index
		_this.cInd=0;//column index
		_this.shown=true;//hidden or shown
		_this.turn=[[-1,-1,-1],[-1,-1,-1]];
		//两组值。组1：三个值是基于横向的分别表示是否存在0折的路线，是否存在1折以内的路线，是否存在2折以内的路线，是为1，否为0，未检测为-1
		//组2:同理，基于竖向
		_this.animTime=0;
		_this.isMatched=false;
		_this.baseX=0;
		_this.baseY=0;
		_this.baseW=0;
		_this.baseH=0;
		
		_this.setBaseSize=function(x, y, w, h){
			_this.baseX=x;
			_this.baseY=y;
			_this.baseW=w;
			_this.baseH=h;
			_this.xCur=x;
			_this.yCur=y;
			_this.wCur=w;
			_this.hCur=h;
		};
		
		_this.tick=function(){
			var ctx=gme.ctx;
			var isSelected=gme.sprLstClcked.indexOf(_this);
			if(_this.shown==false){
				_this.alpha=0.0;
			}else if(isSelected==-1){
				_this.alpha=1.0;
				// 恢复基础大小和位置
				_this.xCur=_this.baseX;
				_this.yCur=_this.baseY;
				_this.wCur=_this.baseW;
				_this.hCur=_this.baseH;
			}else{
				// 选中状态的动画效果
				_this.animTime++;
				var pulseEffect = Math.sin(_this.animTime * 0.1) * 0.05 + 0.95;
				
				// 缩放效果
				var scale = 1.1 * pulseEffect;
				_this.wCur = _this.baseW * scale;
				_this.hCur = _this.baseH * scale;
				_this.xCur = _this.baseX - (_this.wCur - _this.baseW) / 2;
				_this.yCur = _this.baseY - (_this.hCur - _this.baseH) / 2;
				
				// 绘制原始图像
				tickPar();
				
				// 发光边框效果
				var glowSize = 8;
				ctx.save();
				ctx.shadowBlur = glowSize;
				ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
				ctx.strokeStyle = '#FFD700';
				ctx.lineWidth = 3;
				ctx.strokeRect(
					_this.xCur - glowSize/2,
					_this.yCur - glowSize/2,
					_this.wCur + glowSize,
					_this.hCur + glowSize
				);
				ctx.restore();
				
				// 内部高亮效果
				ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
				ctx.fillRect(_this.xCur, _this.yCur, _this.wCur, _this.hCur);
				
				return; // 已经绘制了原始图像，不需要再调用tickPar
			}
			tickPar();
		};
		_this.onClck=function(){
			var ctx=gme.ctx;
			if(gme.sprLstClcked.length<2){
				if(_this.shown){
					gme.sprLstClcked.push(_this);
					// 播放点击音效
					gme.playSound('click');
				}else{
					gme.sprLstClcked.splice(0, gme.sprLstClcked.length);
				}
			}
			console.log(_this.mrk+"  is clicked.");
		};
		
		// 双击事件处理 - 自动寻找并选中相同图案的另一个方块
		_this.onDblClck=function(){
			if(!_this.shown){
				return;
			}
			
			console.log(_this.mrk+"  is double clicked.");
			
			// 播放点击音效
			gme.playSound('click');
			
			// 清空当前选中
			gme.sprLstClcked.splice(0, gme.sprLstClcked.length);
			
			// 选中当前方块
			gme.sprLstClcked.push(_this);
			
			// 寻找另一个相同图案的方块
			for(var i=0;i<gme.sprBoxM.length;i++){
				for(var j=0;j<gme.sprBoxM[i].length;j++){
					var otherBox=gme.sprBoxM[i][j];
					if(otherBox!==_this && otherBox.mrk===_this.mrk && otherBox.shown){
						// 找到相同图案的方块
						gme.sprLstClcked.push(otherBox);
						console.log("Found matching box at: "+i+","+j);
						return;
					}
				}
			}
			
			console.log("No matching box found for: "+_this.mrk);
		};
		return _this;
	}
}

var GameMy={
	createNew:function(canvasIn){
		var _this=Game.createNew(canvasIn);
		var tickPar=_this.tick;
		_this.sprBoxM=[];
		_this.sprLstClcked=[];
		var atlas_wPerImg=175;
		var atlas_span=30;
		_this.rowCnt=4;
		_this.colCnt=4;
		_this.atlasRC_cnt=4;
		_this.sprPthLne=undefined;
		
		// ==================== 音效系统 ====================
		
		// 音效设置
		_this.soundEnabled=true;
		_this.musicEnabled=true;
		_this.audioContext=null;
		
		// 初始化音频上下文
		_this.initAudio=function(){
			try{
				_this.audioContext=new (window.AudioContext || window.webkitAudioContext)();
			}catch(e){
				console.warn('Web Audio API 不支持');
				_this.soundEnabled=false;
			}
		};
		
		// 播放音效
		_this.playSound=function(soundType){
			if(!_this.soundEnabled || !_this.audioContext){
				return;
			}
			
			// 确保音频上下文已启动
			if(_this.audioContext.state==='suspended'){
				_this.audioContext.resume();
			}
			
			var oscillator=_this.audioContext.createOscillator();
			var gainNode=_this.audioContext.createGain();
			
			oscillator.connect(gainNode);
			gainNode.connect(_this.audioContext.destination);
			
			var now=_this.audioContext.currentTime;
			
			switch(soundType){
				case 'click':
					// 点击音效
					oscillator.type='sine';
					oscillator.frequency.setValueAtTime(800, now);
					oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.1);
					gainNode.gain.setValueAtTime(0.3, now);
					gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
					oscillator.start(now);
					oscillator.stop(now + 0.1);
					break;
					
				case 'match':
					// 匹配成功音效
					oscillator.type='sine';
					oscillator.frequency.setValueAtTime(523.25, now); // C5
					oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
					oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
					gainNode.gain.setValueAtTime(0.4, now);
					gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
					oscillator.start(now);
					oscillator.stop(now + 0.4);
					break;
					
				case 'noMatch':
					// 匹配失败音效
					oscillator.type='sawtooth';
					oscillator.frequency.setValueAtTime(200, now);
					oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.2);
					gainNode.gain.setValueAtTime(0.3, now);
					gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
					oscillator.start(now);
					oscillator.stop(now + 0.2);
					break;
					
				case 'win':
					// 胜利音效
					var notes=[523.25, 587.33, 659.25, 783.99]; // C5, D5, E5, G5
					for(var i=0;i<notes.length;i++){
						var osc=_this.audioContext.createOscillator();
						var gain=_this.audioContext.createGain();
						osc.connect(gain);
						gain.connect(_this.audioContext.destination);
						
						osc.type='sine';
						osc.frequency.setValueAtTime(notes[i], now + i * 0.15);
						gain.gain.setValueAtTime(0.4, now + i * 0.15);
						gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.3);
						
						osc.start(now + i * 0.15);
						osc.stop(now + i * 0.15 + 0.3);
					}
					return;
					
				case 'lose':
					// 失败音效
					oscillator.type='sawtooth';
					oscillator.frequency.setValueAtTime(300, now);
					oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.5);
					gainNode.gain.setValueAtTime(0.4, now);
					gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
					oscillator.start(now);
					oscillator.stop(now + 0.5);
					break;
					
				case 'undo':
					// 撤销音效
					oscillator.type='sine';
					oscillator.frequency.setValueAtTime(600, now);
					oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.15);
					gainNode.gain.setValueAtTime(0.3, now);
					gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
					oscillator.start(now);
					oscillator.stop(now + 0.15);
					break;
			}
		};
		
		// 游戏状态
		_this.gameState='menu'; // menu, playing, paused, gameOver
		_this.gameMode='classic'; // classic, timed, infinite
		_this.difficulty='easy'; // easy, normal, hard
		
		// 游戏数据
		_this.score=0;
		_this.timeElapsed=0;
		_this.pairsCleared=0;
		_this.totalPairs=0;
		_this.timerInterval=null;
		
		// 难度配置
		_this.difficultyConfig={
			easy: {rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 120},
			normal: {rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 180},
			hard: {rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 240}
		};
		
		// 撤销功能相关
		_this.history=[];
		_this.maxHistorySize=50;
		_this.isUndoAvailable=false;
		
		// ==================== 界面控制方法 ====================
		
		// 显示开始界面
		_this.showStartScreen=function(){
			_this.hideAllScreens();
			document.getElementById('startScreen').classList.add('active');
			_this.gameState='menu';
			
			// 检查是否有保存的进度，显示继续游戏按钮
			var resumeBtn=document.getElementById('resumeBtn');
			if(resumeBtn){
				if(_this.hasSavedProgress()){
					resumeBtn.classList.remove('hidden');
				}else{
					resumeBtn.classList.add('hidden');
				}
			}
		};
		
		// 显示难度选择界面
		_this.showDifficultySelect=function(){
			_this.hideAllScreens();
			document.getElementById('difficultyScreen').classList.add('active');
		};
		
		// ==================== 闯关模式相关 ====================
		
		// 关卡配置
		_this.levels=[
			// 第1-5关：简单难度 (4×4)
			{level: 1, rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 120, targetTime: 60},
			{level: 2, rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 110, targetTime: 55},
			{level: 3, rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 100, targetTime: 50},
			{level: 4, rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 90, targetTime: 45},
			{level: 5, rowCnt: 4, colCnt: 4, atlasRC_cnt: 4, timeLimit: 80, targetTime: 40},
			// 第6-10关：普通难度 (6×6)
			{level: 6, rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 180, targetTime: 120},
			{level: 7, rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 170, targetTime: 115},
			{level: 8, rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 160, targetTime: 110},
			{level: 9, rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 150, targetTime: 105},
			{level: 10, rowCnt: 6, colCnt: 6, atlasRC_cnt: 6, timeLimit: 140, targetTime: 100},
			// 第11-15关：困难难度 (8×8)
			{level: 11, rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 240, targetTime: 180},
			{level: 12, rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 230, targetTime: 175},
			{level: 13, rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 220, targetTime: 170},
			{level: 14, rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 210, targetTime: 165},
			{level: 15, rowCnt: 8, colCnt: 8, atlasRC_cnt: 8, timeLimit: 200, targetTime: 160}
		];
		
		// 当前关卡
		_this.currentLevel=1;
		
		// 显示关卡选择界面
		_this.showLevelSelect=function(){
			_this.hideAllScreens();
			document.getElementById('levelSelectScreen').classList.add('active');
			
			// 生成关卡按钮
			_this.generateLevelButtons();
		};
		
		// 生成关卡按钮
		_this.generateLevelButtons=function(){
			var levelGrid=document.getElementById('levelGrid');
			if(!levelGrid) return;
			
			levelGrid.innerHTML='';
			
			// 加载关卡进度
			var levelProgress=_this.loadLevelProgress();
			
			for(var i=0;i<_this.levels.length;i++){
				var levelConfig=_this.levels[i];
				var levelNum=levelConfig.level;
				var progress=levelProgress[levelNum];
				
				var btn=document.createElement('button');
				btn.className='level-btn ui-element';
				
				// 检查是否解锁
				var isUnlocked=progress && progress.unlocked;
				var isCompleted=progress && progress.completed;
				
				if(!isUnlocked && levelNum > 1){
					// 未解锁
					btn.classList.add('locked');
					btn.innerHTML='<span class="lock-icon">🔒</span>';
					btn.disabled=true;
				}else{
					// 已解锁
					if(isCompleted){
						btn.classList.add('completed');
					}
					
					btn.innerHTML=levelNum;
					
					// 添加星级
					var starsHtml='<div class="stars">';
					var stars=progress ? progress.stars : 0;
					for(var s=1;s<=3;s++){
						starsHtml+='<span class="star' + (s <= stars ? ' earned' : '') + '">★</span>';
					}
					starsHtml+='</div>';
					btn.innerHTML+=starsHtml;
					
					// 添加点击事件
					btn.onclick=(function(level){
						return function(){
							_this.startLevel(level);
						};
					})(levelNum);
				}
				
				levelGrid.appendChild(btn);
			}
		};
		
		// 开始关卡
		_this.startLevel=function(levelNum){
			var levelConfig=null;
			for(var i=0;i<_this.levels.length;i++){
				if(_this.levels[i].level===levelNum){
					levelConfig=_this.levels[i];
					break;
				}
			}
			
			if(!levelConfig){
				console.error('关卡配置不存在: ' + levelNum);
				return;
			}
			
			// 设置当前关卡
			_this.currentLevel=levelNum;
			_this.gameMode='level';
			
			// 设置关卡参数
			_this.rowCnt=levelConfig.rowCnt;
			_this.colCnt=levelConfig.colCnt;
			_this.atlasRC_cnt=levelConfig.atlasRC_cnt;
			_this.levelTimeLimit=levelConfig.timeLimit;
			_this.levelTargetTime=levelConfig.targetTime;
			
			// 重置游戏数据
			_this.score=0;
			_this.timeElapsed=0;
			_this.pairsCleared=0;
			_this.totalPairs=(_this.rowCnt * _this.colCnt) / 2;
			_this.history=[];
			_this.isUndoAvailable=false;
			
			// 隐藏菜单界面，显示游戏UI
			_this.hideAllScreens();
			_this.showGameUI();
			
			// 初始化游戏
			_this.resetGameBoard();
			_this.gameState='playing';
			
			// 开始计时
			_this.startTimer();
			
			// 更新UI显示
			_this.updateUI();
			
			console.log('开始关卡: ' + levelNum);
		};
		
		// 显示帮助界面
		_this.showHelp=function(){
			_this.hideAllScreens();
			document.getElementById('helpScreen').classList.add('active');
		};
		
		// 显示设置界面
		_this.showSettings=function(){
			_this.hideAllScreens();
			document.getElementById('settingsScreen').classList.add('active');
			
			// 更新设置界面的UI状态
			_this.updateSettingsUI();
		};
		
		// 更新设置界面的UI状态
		_this.updateSettingsUI=function(){
			// 更新主题选择
			var themeOptions=document.querySelectorAll('.theme-option');
			themeOptions.forEach(function(option){
				var theme=option.getAttribute('data-theme');
				if(theme===_this.currentTheme){
					option.classList.add('selected');
				}else{
					option.classList.remove('selected');
				}
			});
			
			// 更新音效开关
			var soundToggle=document.getElementById('soundToggle');
			if(soundToggle){
				if(_this.soundEnabled){
					soundToggle.classList.add('active');
				}else{
					soundToggle.classList.remove('active');
				}
			}
			
			// 更新背景音乐开关
			var musicToggle=document.getElementById('musicToggle');
			if(musicToggle){
				if(_this.musicEnabled){
					musicToggle.classList.add('active');
				}else{
					musicToggle.classList.remove('active');
				}
			}
		};
		
		// 设置主题
		_this.setTheme=function(theme){
			_this.currentTheme=theme;
			
			// 更新body的主题类
			var body=document.body;
			// 移除所有主题类
			body.classList.remove('theme-default', 'theme-blue', 'theme-green', 'theme-orange', 'theme-dark');
			// 添加新的主题类
			body.classList.add('theme-' + theme);
			
			// 更新设置界面的UI
			_this.updateSettingsUI();
			
			// 保存设置
			_this.saveSettings();
			
			console.log('主题已切换为: ' + theme);
		};
		
		// 切换音效
		_this.toggleSound=function(){
			_this.soundEnabled=!_this.soundEnabled;
			
			// 更新UI
			_this.updateSettingsUI();
			
			// 保存设置
			_this.saveSettings();
			
			console.log('音效: ' + (_this.soundEnabled ? '开启' : '关闭'));
		};
		
		// 切换背景音乐
		_this.toggleMusic=function(){
			_this.musicEnabled=!_this.musicEnabled;
			
			// 更新UI
			_this.updateSettingsUI();
			
			// 保存设置
			_this.saveSettings();
			
			console.log('背景音乐: ' + (_this.musicEnabled ? '开启' : '关闭'));
		};
		
		// ==================== 关卡编辑器方法 ====================
		
		// 关卡编辑器状态
		_this.editorRows=6;
		_this.editorCols=8;
		_this.editorBoard=[];
		_this.editorSelectedPattern=null;
		_this.editorMaxPatterns=20; // 最大图案数
		
		// 显示关卡编辑器
		_this.showLevelEditor=function(){
			_this.hideAllScreens();
			document.getElementById('levelEditorScreen').classList.add('active');
			
			// 初始化图案选择器
			_this.initPatternSelector();
			// 初始化编辑器棋盘
			_this.initEditorBoard();
		};
		
		// 初始化图案选择器
		_this.initPatternSelector=function(){
			var selector=document.getElementById('patternSelector');
			if(!selector) return;
			
			selector.innerHTML='';
			
			// 添加"清除"选项
			var clearOption=document.createElement('div');
			clearOption.style.cssText='width: 40px; height: 40px; background: rgba(0,0,0,0.1); border: 2px solid #999; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 20px;';
			clearOption.innerHTML='🗑️';
			clearOption.title='清除图案';
			clearOption.onclick=function(){
				_this.editorSelectedPattern=-1;
				_this.updateEditorStatus();
			};
			selector.appendChild(clearOption);
			
			// 添加所有可用图案
			for(var i=0; i<_this.editorMaxPatterns; i++){
				var patternDiv=document.createElement('div');
				patternDiv.style.cssText='width: 40px; height: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border: 2px solid #e0e0e0; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;';
				patternDiv.innerHTML=i;
				patternDiv.dataset.pattern=i;
				
				patternDiv.onclick=function(){
					var pattern=parseInt(this.dataset.pattern);
					_this.editorSelectedPattern=pattern;
					_this.updateEditorStatus();
				};
				
				selector.appendChild(patternDiv);
			}
		};
		
		// 初始化编辑器棋盘
		_this.initEditorBoard=function(){
			_this.editorRows=parseInt(document.getElementById('editorRows').value) || 6;
			_this.editorCols=parseInt(document.getElementById('editorCols').value) || 8;
			
			// 确保是偶数
			_this.editorRows=Math.max(4, Math.min(12, _this.editorRows));
			_this.editorCols=Math.max(4, Math.min(12, _this.editorCols));
			
			if(_this.editorRows % 2 !== 0) _this.editorRows++;
			if(_this.editorCols % 2 !== 0) _this.editorCols++;
			
			// 初始化棋盘数据
			_this.editorBoard=[];
			for(var r=0; r<_this.editorRows; r++){
				_this.editorBoard[r]=[];
				for(var c=0; c<_this.editorCols; c++){
					_this.editorBoard[r][c]=null;
				}
			}
			
			_this.renderEditorBoard();
			_this.updateEditorStatus();
		};
		
		// 渲染编辑器棋盘
		_this.renderEditorBoard=function(){
			var boardDiv=document.getElementById('editorBoard');
			if(!boardDiv) return;
			
			boardDiv.innerHTML='';
			boardDiv.style.gridTemplateColumns='repeat(' + _this.editorCols + ', 40px)';
			
			for(var r=0; r<_this.editorRows; r++){
				for(var c=0; c<_this.editorCols; c++){
					var cell=document.createElement('div');
					cell.style.cssText='width: 40px; height: 40px; background: white; border: 2px solid #e0e0e0; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
					
					var pattern=_this.editorBoard[r][c];
					if(pattern !== null && pattern !== undefined){
						cell.style.background='linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
						cell.style.border='2px solid #667eea';
						cell.style.color='white';
						cell.style.fontWeight='bold';
						cell.innerHTML=pattern;
					}else{
						cell.innerHTML='';
					}
					
					// 悬停效果
					cell.onmouseover=function(){
						if(_this.editorSelectedPattern !== null){
							this.style.transform='scale(1.05)';
							this.style.boxShadow='0 2px 8px rgba(0,0,0,0.2)';
						}
					};
					cell.onmouseout=function(){
						this.style.transform='scale(1)';
						this.style.boxShadow='none';
					};
					
					// 点击事件
					cell.dataset.row=r;
					cell.dataset.col=c;
					cell.onclick=function(){
						var row=parseInt(this.dataset.row);
						var col=parseInt(this.dataset.col);
						
						if(_this.editorSelectedPattern === null){
							_this.updateEditorStatus();
							return;
						}
						
						if(_this.editorSelectedPattern === -1){
							// 清除图案
							_this.editorBoard[row][col]=null;
						}else{
							// 放置图案
							_this.editorBoard[row][col]=_this.editorSelectedPattern;
						}
						
						_this.renderEditorBoard();
						_this.updateEditorStatus();
					};
					
					boardDiv.appendChild(cell);
				}
			}
		};
		
		// 更新编辑器状态
		_this.updateEditorStatus=function(){
			var statusDiv=document.getElementById('editorStatus');
			if(!statusDiv) return;
			
			var patternText='无';
			if(_this.editorSelectedPattern === -1){
				patternText='清除模式';
			}else if(_this.editorSelectedPattern !== null){
				patternText='图案 ' + _this.editorSelectedPattern;
			}
			
			// 统计图案分布
			var patternCounts={};
			var totalFilled=0;
			var totalCells=_this.editorRows * _this.editorCols;
			
			for(var r=0; r<_this.editorRows; r++){
				for(var c=0; c<_this.editorCols; c++){
					var pattern=_this.editorBoard[r][c];
					if(pattern !== null && pattern !== undefined){
						totalFilled++;
						if(patternCounts[pattern] === undefined){
							patternCounts[pattern]=0;
						}
						patternCounts[pattern]++;
					}
				}
			}
			
			// 检查是否所有图案都是偶数
			var hasOdd=false;
			var oddPatterns=[];
			for(var p in patternCounts){
				if(patternCounts[p] % 2 !== 0){
					hasOdd=true;
					oddPatterns.push(p + '(' + patternCounts[p] + ')');
				}
			}
			
			var statusText='当前选择: ' + patternText + ' | 已填充: ' + totalFilled + '/' + totalCells;
			if(hasOdd){
				statusText += ' | ⚠️ 以下图案数量为奇数: ' + oddPatterns.join(', ');
			}else if(totalFilled > 0){
				statusText += ' | ✓ 所有图案成对';
			}
			
			statusDiv.innerHTML=statusText;
		};
		
		// 清空棋盘
		_this.clearEditorBoard=function(){
			for(var r=0; r<_this.editorRows; r++){
				for(var c=0; c<_this.editorCols; c++){
					_this.editorBoard[r][c]=null;
				}
			}
			_this.renderEditorBoard();
			_this.updateEditorStatus();
		};
		
		// 随机填充棋盘
		_this.randomEditorBoard=function(){
			_this.clearEditorBoard();
			
			var totalCells=_this.editorRows * _this.editorCols;
			var totalPairs=totalCells / 2;
			
			// 生成成对的图案
			var patterns=[];
			for(var i=0; i<totalPairs; i++){
				var pattern=i % _this.editorMaxPatterns;
				patterns.push(pattern, pattern);
			}
			
			// 打乱
			for(var i=patterns.length - 1; i>0; i--){
				var j=Math.floor(Math.random() * (i + 1));
				var temp=patterns[i];
				patterns[i]=patterns[j];
				patterns[j]=temp;
			}
			
			// 填充到棋盘
			var idx=0;
			for(var r=0; r<_this.editorRows; r++){
				for(var c=0; c<_this.editorCols; c++){
					_this.editorBoard[r][c]=patterns[idx];
					idx++;
				}
			}
			
			_this.renderEditorBoard();
			_this.updateEditorStatus();
		};
		
		// 测试关卡
		_this.testEditorLevel=function(){
			// 检查是否有效
			var totalFilled=0;
			var patternCounts={};
			
			for(var r=0; r<_this.editorRows; r++){
				for(var c=0; c<_this.editorCols; c++){
					var pattern=_this.editorBoard[r][c];
					if(pattern !== null && pattern !== undefined){
						totalFilled++;
						if(patternCounts[pattern] === undefined){
							patternCounts[pattern]=0;
						}
						patternCounts[pattern]++;
					}
				}
			}
			
			var totalCells=_this.editorRows * _this.editorCols;
			var errors=[];
			
			if(totalFilled !== totalCells){
				errors.push('棋盘未填满 (' + totalFilled + '/' + totalCells + ')');
			}
			
			for(var p in patternCounts){
				if(patternCounts[p] % 2 !== 0){
					errors.push('图案 ' + p + ' 数量为奇数 (' + patternCounts[p] + ')');
				}
			}
			
			if(errors.length > 0){
				alert('关卡测试失败:\n• ' + errors.join('\n• '));
				return false;
			}
			
			alert('关卡测试通过！\n• 棋盘大小: ' + _this.editorRows + 'x' + _this.editorCols + '\n• 总对数: ' + (totalCells / 2) + '\n\n可以保存并开始游戏了！');
			return true;
		};
		
		// 保存关卡
		_this.saveEditorLevel=function(){
			if(!_this.testEditorLevel()){
				return;
			}
			
			var levelName=document.getElementById('editorLevelName').value || '自定义关卡';
			
			var levelData={
				name: levelName,
				rows: _this.editorRows,
				cols: _this.editorCols,
				board: JSON.parse(JSON.stringify(_this.editorBoard)),
				createdAt: Date.now()
			};
			
			try{
				var customLevelsStr=localStorage.getItem('link_game_custom_levels');
				var customLevels=customLevelsStr ? JSON.parse(customLevelsStr) : [];
				
				customLevels.push(levelData);
				localStorage.setItem('link_game_custom_levels', JSON.stringify(customLevels));
				
				alert('关卡已保存！\n名称: ' + levelName + '\n总共有 ' + customLevels.length + ' 个自定义关卡');
			}catch(e){
				console.error('保存关卡失败:', e);
				alert('保存失败: ' + e.message);
			}
		};
		
		// 加载关卡
		_this.loadEditorLevel=function(){
			try{
				var customLevelsStr=localStorage.getItem('link_game_custom_levels');
				var customLevels=customLevelsStr ? JSON.parse(customLevelsStr) : [];
				
				if(customLevels.length === 0){
					alert('没有保存的自定义关卡');
					return;
				}
				
				// 简单的选择对话框
				var levelList=customLevels.map(function(l, idx){
					var date=new Date(l.createdAt);
					return (idx + 1) + '. ' + l.name + ' (' + l.rows + 'x' + l.cols + ') - ' + date.toLocaleDateString();
				});
				
				var selectedStr=prompt('选择要加载的关卡 (输入序号):\n\n' + levelList.join('\n'), '1');
				if(selectedStr === null) return;
				
				var selectedIdx=parseInt(selectedStr) - 1;
				if(isNaN(selectedIdx) || selectedIdx < 0 || selectedIdx >= customLevels.length){
					alert('无效的序号');
					return;
				}
				
				var level=customLevels[selectedIdx];
				
				// 更新表单值
				document.getElementById('editorRows').value=level.rows;
				document.getElementById('editorCols').value=level.cols;
				document.getElementById('editorLevelName').value=level.name;
				
				_this.editorRows=level.rows;
				_this.editorCols=level.cols;
				_this.editorBoard=JSON.parse(JSON.stringify(level.board));
				
				_this.renderEditorBoard();
				_this.updateEditorStatus();
				
				alert('已加载关卡: ' + level.name);
			}catch(e){
				console.error('加载关卡失败:', e);
				alert('加载失败: ' + e.message);
			}
		};
		
		// 开始玩自定义关卡
		_this.startCustomLevel=function(levelData){
			if(!levelData) return;
			
			_this.gameMode='custom';
			_this.difficulty='custom';
			
			_this.rowCnt=levelData.rows;
			_this.colCnt=levelData.cols;
			_this.atlasRC_cnt=20; // 使用全部图案
			
			// 重置游戏数据
			_this.score=0;
			_this.timeElapsed=0;
			_this.pairsCleared=0;
			_this.totalPairs=(_this.rowCnt * _this.colCnt) / 2;
			_this.history=[];
			_this.isUndoAvailable=false;
			
			// 隐藏菜单界面，显示游戏UI
			_this.hideAllScreens();
			_this.showGameUI();
			
			// 初始化音频上下文
			if(!_this.audioContext){
				_this.initAudio();
			}
			
			// 使用自定义棋盘数据
			_this.gameBoard=[];
			_this.sprBoard=[];
			
			for(var r=0; r<_this.rowCnt; r++){
				_this.gameBoard[r]=[];
				_this.sprBoard[r]=[];
				for(var c=0; c<_this.colCnt; c++){
					var pattern=levelData.board[r][c];
					_this.gameBoard[r][c]=pattern;
					
					var sprite=_this.boardScene.addNewSprite('boardItem');
					sprite.type='boardItem';
					sprite.r=r;
					sprite.c=c;
					sprite.pattern=pattern;
					
					// 计算精灵在棋盘上的位置
					var marginX=(_this.SCREEN_W - _this.colCnt * _this.cellW) / 2;
					var marginY=(_this.SCREEN_H - _this.rowCnt * _this.cellH) / 2;
					
					sprite.pos.x=marginX + c * _this.cellW;
					sprite.pos.y=marginY + r * _this.cellH;
					sprite.size.w=_this.cellW;
					sprite.size.h=_this.cellH;
					
					_this.sprBoard[r][c]=sprite;
				}
			}
			
			_this.gameState='playing';
			
			// 更新UI
			_this.updateUI();
			
			console.log('开始自定义关卡: ' + levelData.name);
		};
		
		// 隐藏所有界面
		_this.hideAllScreens=function(){
			var screens=document.querySelectorAll('.screen');
			screens.forEach(function(screen){
				screen.classList.remove('active');
			});
			document.getElementById('gameUI').classList.add('hidden');
		};
		
		// 显示游戏UI
		_this.showGameUI=function(){
			document.getElementById('gameUI').classList.remove('hidden');
		};
		
		// ==================== 游戏流程方法 ====================
		
		// 开始游戏
		_this.startGame=function(mode, difficulty){
			_this.gameMode=mode || 'classic';
			_this.difficulty=difficulty || 'easy';
			
			// 初始化音频上下文（需要用户交互）
			if(!_this.audioContext){
				_this.initAudio();
			}
			
			// 根据难度设置棋盘大小
			var config=_this.difficultyConfig[_this.difficulty];
			_this.rowCnt=config.rowCnt;
			_this.colCnt=config.colCnt;
			_this.atlasRC_cnt=config.atlasRC_cnt;
			
			// 重置游戏数据
			_this.score=0;
			_this.timeElapsed=0;
			_this.pairsCleared=0;
			_this.totalPairs=(_this.rowCnt * _this.colCnt) / 2;
			_this.history=[];
			_this.isUndoAvailable=false;
			
			// 隐藏菜单界面，显示游戏UI
			_this.hideAllScreens();
			_this.showGameUI();
			
			// 初始化游戏
			_this.resetGameBoard();
			_this.gameState='playing';
			
			// 开始计时
			_this.startTimer();
			
			// 更新UI显示
			_this.updateUI();
			
			console.log('游戏开始: 模式=' + _this.gameMode + ', 难度=' + _this.difficulty);
		};
		
		// 重置游戏棋盘
		_this.resetGameBoard=function(){
			// 清空现有棋盘
			_this.sprBoxM=[];
			_this.sprLstClcked=[];
			
			// 重新初始化场景
			if(_this.sceneCur){
				_this.sceneCur.sprites=[];
			}
			
			var scene1=Scene.createNew();
			_this.pushScene(scene1);
			
			var sprBck=SprBck.createNew(_this, "other");
			scene1.pushSprite(sprBck);
			
			_this.sprPthLne=SprPthLne.createNew(_this, "other");
			scene1.pushSprite(_this.sprPthLne);
			
			var boxW=_this.ctx.canvas.width/_this.colCnt;
			var boxH=_this.ctx.canvas.height/_this.rowCnt;
			
			for(let i=0;i<_this.rowCnt;i++){
				var sprBoxRowLst=[];
				for(let j=0;j<_this.colCnt;j++){
					var sprBox=SprBox.createNew(_this, "animals");
					sprBox.wClpCur=atlas_wPerImg;
					sprBox.hClpCur=atlas_wPerImg;
					var x=boxW*j;
					var y=boxH*i;
					sprBox.setBaseSize(x, y, boxW, boxH);
					sprBox.shown=true;
					sprBox.rInd=i;
					sprBox.cInd=j;
					scene1.pushSprite(sprBox);
					sprBoxRowLst.push(sprBox);
				}
				_this.sprBoxM.push(sprBoxRowLst);
			}
			
			// 生成图案
			genPattern();
		};
		
		// 开始计时
		_this.startTimer=function(){
			if(_this.timerInterval){
				clearInterval(_this.timerInterval);
			}
			
			_this.timerInterval=setInterval(function(){
				if(_this.gameState==='playing'){
					_this.timeElapsed++;
					_this.updateUI();
					
					// 检查时间限制
					if(_this.gameMode==='level' && _this.levelTimeLimit){
						// 闯关模式
						if(_this.timeElapsed >= _this.levelTimeLimit){
							_this.gameOver(false);
						}
					}else if(_this.gameMode==='timed'){
						// 限时模式
						var timeLimit=_this.difficultyConfig[_this.difficulty].timeLimit;
						if(_this.timeElapsed >= timeLimit){
							_this.gameOver(false);
						}
					}
				}
			}, 1000);
		};
		
		// 暂停游戏
		_this.pauseGame=function(){
			if(_this.gameState==='playing'){
				_this.gameState='paused';
				// 保存游戏进度
				_this.saveGameProgress();
				_this.hideAllScreens();
				document.getElementById('pauseScreen').classList.add('active');
				console.log('游戏暂停');
			}
		};
		
		// 继续游戏
		_this.resumeGame=function(){
			if(_this.gameState==='paused'){
				_this.gameState='playing';
				_this.hideAllScreens();
				_this.showGameUI();
				console.log('游戏继续');
			}
		};
		
		// 重新开始游戏
		_this.restartGame=function(){
			_this.startGame(_this.gameMode, _this.difficulty);
		};
		
		// 退出游戏
		_this.quitGame=function(){
			if(_this.timerInterval){
				clearInterval(_this.timerInterval);
				_this.timerInterval=null;
			}
			// 如果游戏正在进行中，保存进度
			if(_this.gameState==='playing' || _this.gameState==='paused'){
				_this.saveGameProgress();
			}
			_this.gameState='menu';
			_this.showStartScreen();
		};
		
		// 游戏结束
		_this.gameOver=function(isWin){
			if(_this.timerInterval){
				clearInterval(_this.timerInterval);
				_this.timerInterval=null;
			}
			
			_this.gameState='gameOver';
			
			// 播放胜利或失败音效
			if(isWin){
				_this.playSound('win');
			}else{
				_this.playSound('lose');
			}
			
			// 保存最高分
			if(_this.score > 0){
				_this.saveHighScore(_this.gameMode, _this.difficulty, _this.score, _this.timeElapsed);
			}
			
			// 清除游戏进度（游戏结束后不再需要继续）
			_this.clearGameProgress();
			
			// 显示结算界面
			_this.hideAllScreens();
			document.getElementById('resultScreen').classList.add('active');
			
			// 更新结算信息
			var resultTitle=document.getElementById('resultTitle');
			if(isWin){
				resultTitle.textContent='恭喜通关！';
				resultTitle.className='result-title result-win';
			}else{
				resultTitle.textContent='游戏结束';
				resultTitle.className='result-title result-lose';
			}
			
			document.getElementById('finalScore').textContent=_this.score;
			document.getElementById('finalTime').textContent=_this.formatTime(_this.timeElapsed);
			document.getElementById('pairsCleared').textContent=_this.pairsCleared;
			
			// 显示星级（如果是闯关模式或胜利）
			var starDisplay=document.getElementById('starDisplay');
			if(isWin && _this.gameMode==='level'){
				var stars=_this.calculateStars();
				var starText='';
				for(var i=0; i<3; i++){
					starText += (i < stars) ? '⭐' : '☆';
				}
				starDisplay.textContent=starText + ' (' + stars + '星)';
				starDisplay.style.display='block';
			}else if(isWin){
				starDisplay.textContent='🎉 恭喜通关！';
				starDisplay.style.display='block';
			}else{
				starDisplay.style.display='none';
			}
			
			console.log('游戏结束: 胜利=' + isWin + ', 分数=' + _this.score + ', 用时=' + _this.formatTime(_this.timeElapsed));
		};
		
		// 分享战绩
		_this.shareResult=function(){
			var isWin=document.getElementById('resultTitle').textContent==='恭喜通关！';
			var score=document.getElementById('finalScore').textContent;
			var time=document.getElementById('finalTime').textContent;
			var pairs=document.getElementById('pairsCleared').textContent;
			
			// 获取游戏模式和难度
			var modeText='';
			switch(_this.gameMode){
				case 'classic': modeText='经典模式'; break;
				case 'timed': modeText='限时模式'; break;
				case 'infinite': modeText='无限模式'; break;
				case 'level': modeText='闯关模式(第' + _this.currentLevel + '关)'; break;
				case 'custom': modeText='自定义关卡'; break;
				default: modeText='未知模式';
			}
			
			var difficultyText='';
			switch(_this.difficulty){
				case 'easy': difficultyText='简单'; break;
				case 'normal': difficultyText='普通'; break;
				case 'hard': difficultyText='困难'; break;
				case 'custom': difficultyText='自定义'; break;
				default: difficultyText='未知难度';
			}
			
			// 构建分享文本
			var shareText='【连连看游戏战绩】\n\n';
			shareText += (isWin ? '🎉 胜利！' : '💔 游戏结束') + '\n\n';
			shareText += '游戏模式: ' + modeText + '\n';
			shareText += '难度等级: ' + difficultyText + '\n';
			shareText += '最终得分: ' + score + ' 分\n';
			shareText += '游戏用时: ' + time + '\n';
			shareText += '消除对数: ' + pairs + ' 对\n';
			
			// 如果是闯关模式，添加星级
			if(_this.gameMode==='level' && isWin){
				var stars=_this.calculateStars();
				var starEmoji='';
				for(var i=0; i<3; i++){
					starEmoji += (i < stars) ? '⭐' : '☆';
				}
				shareText += '获得星级: ' + starEmoji + '\n';
			}
			
			shareText += '\n—— 来自连连看游戏';
			
			// 尝试复制到剪贴板
			try{
				// 检查是否支持clipboard API
				if(navigator.clipboard && navigator.clipboard.writeText){
					navigator.clipboard.writeText(shareText).then(function(){
						alert('战绩已复制到剪贴板！\n\n可以粘贴分享给好友了。');
					}).catch(function(err){
						console.error('复制失败:', err);
						_this.showShareDialog(shareText);
					});
				}else{
					_this.showShareDialog(shareText);
				}
			}catch(e){
				console.error('分享失败:', e);
				_this.showShareDialog(shareText);
			}
		};
		
		// 显示分享对话框
		_this.showShareDialog=function(text){
			// 创建一个textarea元素用于复制
			var textarea=document.createElement('textarea');
			textarea.value=text;
			textarea.style.position='fixed';
			textarea.style.left='-9999px';
			textarea.style.top='-9999px';
			document.body.appendChild(textarea);
			
			// 选择并复制
			textarea.select();
			try{
				document.execCommand('copy');
				alert('战绩已复制到剪贴板！\n\n可以粘贴分享给好友了。');
			}catch(e){
				// 如果复制失败，显示文本让用户手动复制
				alert('请长按选择并复制以下战绩：\n\n' + text);
			}
			
			// 移除临时元素
			document.body.removeChild(textarea);
		};
		
		// 检查游戏是否完成
		_this.checkGameComplete=function(){
			var remaining=0;
			for(var i=0;i<_this.sprBoxM.length;i++){
				for(var j=0;j<_this.sprBoxM[i].length;j++){
					if(_this.sprBoxM[i][j].shown){
						remaining++;
					}
				}
			}
			
			// 更新剩余数量
			_this.updateUI();
			
			// 根据游戏模式处理
			if(_this.gameMode==='infinite'){
				// 无限模式：如果没有剩余方块，刷新棋盘
				if(remaining===0){
					_this.refreshInfiniteBoard();
				}
			}else{
				// 经典模式、限时模式、闯关模式：如果没有剩余方块，游戏胜利
				if(remaining===0){
					// 添加通关奖励分数
					_this.score += 1000;
					
					// 如果是闯关模式，计算星级并保存进度
					if(_this.gameMode==='level'){
						var stars=_this.calculateStars();
						_this.saveLevelProgress(_this.currentLevel, stars);
						console.log('关卡 ' + _this.currentLevel + ' 完成，获得 ' + stars + ' 星');
					}
					
					_this.gameOver(true);
				}
			}
		};
		
		// 无限模式：刷新棋盘
		_this.refreshInfiniteBoard=function(){
			console.log('无限模式：刷新棋盘');
			
			// 显示所有方块
			for(var i=0;i<_this.sprBoxM.length;i++){
				for(var j=0;j<_this.sprBoxM[i].length;j++){
					_this.sprBoxM[i][j].shown=true;
				}
			}
			
			// 重新生成图案
			genPattern();
			
			// 添加奖励分数
			_this.score += 500;
			_this.updateUI();
		};
		
		// 计算星级评价
		_this.calculateStars=function(){
			// 3星：在目标时间的1.5倍内完成
			// 2星：在目标时间的2倍内完成
			// 1星：在时间限制内完成
			
			if(!_this.levelTargetTime || !_this.levelTimeLimit){
				return 1; // 默认1星
			}
			
			var time=_this.timeElapsed;
			
			if(time <= _this.levelTargetTime * 1.5){
				return 3;
			}else if(time <= _this.levelTargetTime * 2){
				return 2;
			}else{
				return 1;
			}
		};
		
		// ==================== UI更新方法 ====================
		
		// 更新UI显示
		_this.updateUI=function(){
			// 更新分数
			var scoreDisplay=document.getElementById('scoreDisplay');
			if(scoreDisplay){
				scoreDisplay.textContent=_this.score;
			}
			
			// 更新时间
			var timeDisplay=document.getElementById('timeDisplay');
			if(timeDisplay){
				timeDisplay.textContent=_this.formatTime(_this.timeElapsed);
			}
			
			// 更新剩余方块数量
			var remaining=0;
			for(var i=0;i<_this.sprBoxM.length;i++){
				for(var j=0;j<_this.sprBoxM[i].length;j++){
					if(_this.sprBoxM[i][j].shown){
						remaining++;
					}
				}
			}
			
			var remainingDisplay=document.getElementById('remainingDisplay');
			if(remainingDisplay){
				remainingDisplay.textContent=remaining;
			}
		};
		
		// 格式化时间
		_this.formatTime=function(seconds){
			var mins=Math.floor(seconds / 60);
			var secs=seconds % 60;
			return (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
		};
		
		// ==================== 本地存档功能 ====================
		
		// localStorage 键名
		_this.storageKeys={
			settings: 'linkgame_settings',
			highScores: 'linkgame_highscores',
			gameProgress: 'linkgame_progress',
			levelProgress: 'linkgame_levelprogress'
		};
		
		// 保存游戏设置
		_this.saveSettings=function(){
			var settings={
				difficulty: _this.difficulty,
				theme: _this.currentTheme || 'default',
				soundEnabled: _this.soundEnabled !== false,
				musicEnabled: _this.musicEnabled !== false,
				lastPlayed: Date.now()
			};
			
			try{
				localStorage.setItem(_this.storageKeys.settings, JSON.stringify(settings));
				console.log('设置已保存');
			}catch(e){
				console.error('保存设置失败:', e);
			}
		};
		
		// 加载游戏设置
		_this.loadSettings=function(){
			try{
				var settingsStr=localStorage.getItem(_this.storageKeys.settings);
				if(settingsStr){
					var settings=JSON.parse(settingsStr);
					_this.difficulty=settings.difficulty || 'easy';
					_this.currentTheme=settings.theme || 'default';
					_this.soundEnabled=settings.soundEnabled !== false;
					_this.musicEnabled=settings.musicEnabled !== false;
					console.log('设置已加载:', settings);
					return settings;
				}
			}catch(e){
				console.error('加载设置失败:', e);
			}
			return null;
		};
		
		// 保存最高分
		_this.saveHighScore=function(mode, difficulty, score, time){
			try{
				var highScoresStr=localStorage.getItem(_this.storageKeys.highScores);
				var highScores=highScoresStr ? JSON.parse(highScoresStr) : {};
				
				var key=mode + '_' + difficulty;
				if(!highScores[key]){
					highScores[key]=[];
				}
				
				// 添加新记录
				highScores[key].push({
					score: score,
					time: time,
					date: Date.now()
				});
				
				// 按分数排序，只保留前10条
				highScores[key].sort(function(a, b){
					return b.score - a.score;
				});
				highScores[key]=highScores[key].slice(0, 10);
				
				localStorage.setItem(_this.storageKeys.highScores, JSON.stringify(highScores));
				console.log('最高分已保存');
			}catch(e){
				console.error('保存最高分失败:', e);
			}
		};
		
		// 加载最高分
		_this.loadHighScores=function(mode, difficulty){
			try{
				var highScoresStr=localStorage.getItem(_this.storageKeys.highScores);
				if(highScoresStr){
					var highScores=JSON.parse(highScoresStr);
					var key=mode + '_' + difficulty;
					return highScores[key] || [];
				}
			}catch(e){
				console.error('加载最高分失败:', e);
			}
			return [];
		};
		
		// 保存游戏进度（用于暂停后继续）
		_this.saveGameProgress=function(){
			if(_this.gameState!=='playing' && _this.gameState!=='paused'){
				return false;
			}
			
			try{
				// 保存棋盘状态
				var boardState=[];
				for(var i=0;i<_this.sprBoxM.length;i++){
					var row=[];
					for(var j=0;j<_this.sprBoxM[i].length;j++){
						var box=_this.sprBoxM[i][j];
						row.push({
							mrk: box.mrk,
							shown: box.shown,
							rInd: box.rInd,
							cInd: box.cInd
						});
					}
					boardState.push(row);
				}
				
				var progress={
					gameMode: _this.gameMode,
					difficulty: _this.difficulty,
					score: _this.score,
					timeElapsed: _this.timeElapsed,
					pairsCleared: _this.pairsCleared,
					rowCnt: _this.rowCnt,
					colCnt: _this.colCnt,
					boardState: boardState,
					timestamp: Date.now()
				};
				
				localStorage.setItem(_this.storageKeys.gameProgress, JSON.stringify(progress));
				console.log('游戏进度已保存');
				return true;
			}catch(e){
				console.error('保存游戏进度失败:', e);
				return false;
			}
		};
		
		// 加载游戏进度
		_this.loadGameProgress=function(){
			try{
				var progressStr=localStorage.getItem(_this.storageKeys.gameProgress);
				if(progressStr){
					var progress=JSON.parse(progressStr);
					console.log('游戏进度已加载:', progress);
					return progress;
				}
			}catch(e){
				console.error('加载游戏进度失败:', e);
			}
			return null;
		};
		
		// 清除游戏进度
		_this.clearGameProgress=function(){
			try{
				localStorage.removeItem(_this.storageKeys.gameProgress);
				console.log('游戏进度已清除');
			}catch(e){
				console.error('清除游戏进度失败:', e);
			}
		};
		
		// 保存关卡进度（闯关模式）
		_this.saveLevelProgress=function(level, stars){
			try{
				var levelProgressStr=localStorage.getItem(_this.storageKeys.levelProgress);
				var levelProgress=levelProgressStr ? JSON.parse(levelProgressStr) : {};
				
				levelProgress[level]={
					stars: stars,
					bestScore: _this.score,
					bestTime: _this.timeElapsed,
					completed: true,
					lastPlayed: Date.now()
				};
				
				// 解锁下一关
				if(levelProgress[level + 1]===undefined){
					levelProgress[level + 1]={
						stars: 0,
						bestScore: 0,
						bestTime: 0,
						completed: false,
						unlocked: true
					};
				}else if(!levelProgress[level + 1].unlocked){
					levelProgress[level + 1].unlocked=true;
				}
				
				localStorage.setItem(_this.storageKeys.levelProgress, JSON.stringify(levelProgress));
				console.log('关卡进度已保存');
			}catch(e){
				console.error('保存关卡进度失败:', e);
			}
		};
		
		// 加载关卡进度
		_this.loadLevelProgress=function(){
			try{
				var levelProgressStr=localStorage.getItem(_this.storageKeys.levelProgress);
				if(levelProgressStr){
					return JSON.parse(levelProgressStr);
				}
			}catch(e){
				console.error('加载关卡进度失败:', e);
			}
			// 返回默认进度（第一关解锁）
			return {
				1: {
					stars: 0,
					bestScore: 0,
					bestTime: 0,
					completed: false,
					unlocked: true
				}
			};
		};
		
		// 检查是否有保存的游戏进度
		_this.hasSavedProgress=function(){
			try{
				return localStorage.getItem(_this.storageKeys.gameProgress) !== null;
			}catch(e){
				return false;
			}
		};
		
		// 从保存的进度恢复游戏
		_this.resumeFromSavedProgress=function(){
			var progress=_this.loadGameProgress();
			if(!progress){
				console.log('没有保存的游戏进度');
				return false;
			}
			
			// 设置游戏参数
			_this.gameMode=progress.gameMode;
			_this.difficulty=progress.difficulty;
			_this.score=progress.score;
			_this.timeElapsed=progress.timeElapsed;
			_this.pairsCleared=progress.pairsCleared;
			_this.rowCnt=progress.rowCnt;
			_this.colCnt=progress.colCnt;
			
			// 重置游戏棋盘
			_this.resetGameBoard();
			
			// 恢复棋盘状态
			if(progress.boardState){
				for(var i=0;i<progress.boardState.length && i<_this.sprBoxM.length;i++){
					for(var j=0;j<progress.boardState[i].length && j<_this.sprBoxM[i].length;j++){
						var savedState=progress.boardState[i][j];
						var box=_this.sprBoxM[i][j];
						box.mrk=savedState.mrk;
						box.shown=savedState.shown;
					}
				}
			}
			
			// 隐藏菜单界面，显示游戏UI
			_this.hideAllScreens();
			_this.showGameUI();
			
			// 设置游戏状态
			_this.gameState='playing';
			
			// 开始计时
			_this.startTimer();
			
			// 更新UI显示
			_this.updateUI();
			
			console.log('游戏已从保存的进度恢复');
			return true;
		};
		
		// 记录操作到历史
		_this.recordHistory=function(actionType, data){
			var historyItem={
				type: actionType,
				data: data,
				timestamp: Date.now()
			};
			_this.history.push(historyItem);
			// 限制历史记录大小
			if(_this.history.length>_this.maxHistorySize){
				_this.history.shift();
			}
			_this.isUndoAvailable=true;
		};
		
		// 撤销操作
		_this.undo=function(){
			if(_this.history.length===0){
				console.log("没有可撤销的操作");
				return false;
			}
			
			var lastAction=_this.history.pop();
			if(lastAction.type==='eliminate'){
				// 恢复消除的方块
				var boxes=lastAction.data.boxes;
				for(var i=0;i<boxes.length;i++){
					var boxInfo=boxes[i];
					var box=_this.sprBoxM[boxInfo.rInd][boxInfo.cInd];
					box.shown=true;
				}
				
				// 播放撤销音效
				_this.playSound('undo');
				
				// 更新UI
				_this.updateUI();
				
				console.log("已撤销消除操作");
				return true;
			}
			
			// 如果没有历史记录了，设置撤销不可用
			if(_this.history.length===0){
				_this.isUndoAvailable=false;
			}
			return false;
		};
		
		_this.tick=function(){
			// 只在游戏状态为 playing 时执行游戏逻辑
			if(_this.gameState!=='playing'){
				tickPar();
				return;
			}
			
		    var route=[];
			if(_this.sprLstClcked.length==2){
				route=judgeDiff(_this.sprLstClcked[0],_this.sprLstClcked[1]);
			}
			if(route.length>=2){
				// 播放匹配成功音效
				_this.playSound('match');
				
			    // 记录消除操作
			    var eliminatedBoxes=[];
			    eliminatedBoxes.push({
			    	rInd: route[0].rInd,
			    	cInd: route[0].cInd,
			    	mrk: route[0].mrk
			    });
			    eliminatedBoxes.push({
			    	rInd: route[route.length-1].rInd,
			    	cInd: route[route.length-1].cInd,
			    	mrk: route[route.length-1].mrk
			    });
			    _this.recordHistory('eliminate', {boxes: eliminatedBoxes});
			    
			    // 增加分数
			    _this.score += 100;
			    _this.pairsCleared++;
			    
			    // 更新UI
			    _this.updateUI();
			    
			    if(route.length>2){
					genLnePLst(route);
					_this.sprPthLne.sprLst.push(route[0]);
			    	_this.sprPthLne.sprLst.push(route[route.length-1]);
				}else{
					route[0].shown=false;
					route[route.length-1].shown=false;
				}
				
				// 检查游戏是否完成
				_this.checkGameComplete();
			}
			tickPar();
		};

		var getVecNorm=function(x,y){
			var mag=Math.sqrt(x*x+y*y);
			if(mag==0){
				return [0,0,0];
			}
			var ret=[x/mag,y/mag,mag];
			return ret;

		}
		var genLnePLst=function(r){
			var segCnt=10;
			for(let i=1;i<r.length;i++){
				var spr2=r[i];
				var spr1=r[i-1];
				var spr1xCent=spr1.xCur+spr1.wCur/2;
				var spr1yCent=spr1.yCur+spr1.hCur/2;
				var spr2xCent=spr2.xCur+spr2.wCur/2;
				var spr2yCent=spr2.yCur+spr2.hCur/2;
				var dir=[spr2xCent-spr1xCent,spr2yCent-spr1yCent];
				var vecRet=getVecNorm(dir[0],dir[1]);
				dir=[vecRet[0],vecRet[1]];
				var lenTot=vecRet[2];
				var lenSeg=lenTot/segCnt;
				for(let j=0;j<segCnt;j++){
					var lenTmp=lenSeg*j;
					var p=[spr1xCent+dir[0]*lenTmp,spr1yCent+dir[1]*lenTmp];
					_this.sprPthLne.pLst.push(p);
				}
			}

		}

		/**
		 * 
		 * @param {*} spr1 起始方格实例
		 * @param {*} spr2 结束方格实例
		 * @param {[]} needed 带有两个元素的数组，元素1：表示到达第二个方格的路线最终是横着到达的所需的最多折数。元素2：表示到达第二个方格的路线最终是竖着到达的所需的最多折数。初始值是[2,2]
		 * @param {[]} vstRecur 表示一次路线递归探测的过程中，已经探测过的方格，不能在递归中出现第二次探测
		 * @param {[]} route 记录有效通路的节点
		 * @returns 两元素数组，元素1：值0表示横向，值1表示竖向。元素2：表示经过几折到达
		 */
		var judgeRoute=function(spr1,spr2,needed,vstRecur,route){
			if(spr1.rInd==spr2.rInd && Math.abs(spr1.cInd-spr2.cInd)==1 && needed[0]>=0){
				return [0,0];
			}
			if(spr1.cInd==spr2.cInd && Math.abs(spr1.rInd-spr2.rInd)==1 && needed[1]>=0){
				return [1,0];
			}
			var offset=[[0,-1],[0,1],[-1,0],[1,0]];//围绕结束方格的上下左右四个格的偏移，前两个元素横向偏移，后两个元素竖向偏移
			for(let i=0;i<offset.length;i++){
				if(needed[0]<0 && i<2){
					continue;//如果i<2即将探测横向偏移的两个格，但need[0]<0(表示不需要横向偏移)
				}
				if(needed[1]<0 && i>=2){
					continue;//同上，但是关于竖向偏移
				}
				var p2Pre={rInd:spr2.rInd+offset[i][0],cInd:spr2.cInd+offset[i][1]};
				if(p2Pre.rInd<0 || p2Pre.rInd>=_this.sprBoxM.length || p2Pre.cInd<0 || p2Pre.cInd>=_this.sprBoxM.length){
					continue;
				}
				var sprPre=_this.sprBoxM[p2Pre.rInd][p2Pre.cInd];//到达spr2的前一个格子这里记做sprPre
				if(sprPre.shown){
					continue;
				}
				var sprPreExistInd=vstRecur.indexOf(sprPre);
				if(sprPreExistInd>=0){
					//console.log("vstRecur exist index:  "+sprPre.rInd+" "+sprPre.cInd+" "+sprPreExistInd);
					continue;
				}
				//上面三种情况是一些边界条件的探测，不符合的情况跳过
				var needR=i<2?needed[0]:needed[1]-1;//if sprPre是横向偏移的格子，那到达sprPre方格的路线最终是横着到达的所需的最多折数，等于spr2的needed[0]。
				var needC=i<2?needed[0]-1:needed[1];//if sprPre是横向偏移的格子，那到达sprPre方格的路线最终是竖着到达的所需的最多折数，等于spr2的needed[0]-1。
				var exstR=0;
				var exstC=0;
				//为了免去重复计算，这里存储了以前计算过的值。如下：
				if(needR>=0){
					exstR=sprPre.turn[0][needR];//先尝试sprPre的turn数组里的值。
				}
				if(exstR==1){
					return [0,needR];
				}
				if(needC>=0){
					exstC=sprPre.turn[1][needC];
				}
				if(exstC==1){
					return [1,needC];
				}
				//exstR=0 or -1, exstC=0 or -1
				if(exstR==0){
					needR=-1;//disable judge row
				}
				if(exstC==0){
					needC=-1;
				}
				vstRecur.push(sprPre);
				var ret=judgeRoute(spr1,sprPre,[needR,needC],vstRecur,route);
				vstRecur.pop();
				if(ret[0]>=0){
				    //find a path
					route.push(sprPre);
					sprPre.turn[ret[0]][ret[1]]=1;
					var tmpRet=[];
					if(i<2){//row's grid
						if(ret[0]==0){//from row
							tmpRet=[0,ret[1]];
						}else{
							tmpRet=[0,ret[1]+1];
						}
					}else{//col's grid
						if(ret[0]==0){//from row
							tmpRet=[1,ret[1]+1];
						}else{
							tmpRet=[1,ret[1]];
						}
					}
					return tmpRet;
				}else{
					sprPre.turn[0][needR]=0;
					sprPre.turn[1][needC]=0;
				}
				
			}
			return [-1,-1]; 
		}

		var judgeDiff=function(spr1, spr2){
		    var route=[];
			_this.sprLstClcked.splice(0, _this.sprLstClcked.length);
			if(spr1==spr2 || spr1.mrk!=spr2.mrk){
				return route;
			}
			route.push(spr1);
			var vstRecur=[spr1, spr2];
			var isOK=judgeRoute(spr1,spr2,[2,2],vstRecur,route);
		
			for(let i=0;i<_this.sprBoxM.length;i++){
				var boxRow=_this.sprBoxM[i];
				for(let j=0;j<boxRow.length;j++){
					var spr=boxRow[j];
					spr.turn=[[-1,-1,-1],[-1,-1,-1]];//[r,c]
				}
			}
			if(isOK[0]>=0){
			    route.push(spr2);
			    
			}
			return route;
		};

		var genPattern1=function(){
			var sprBoxM=_this.sprBoxM;
			var atlasRC_cnt=4;
			
			for(let i=0;i<sprBoxM.length;i++){
				var sprBoxRowLst=sprBoxM[i];
				for(let j=0;j<sprBoxRowLst.length;j++){
					var sprBox=sprBoxRowLst[j];
					var atlasRInd=Math.floor(Math.random()*atlasRC_cnt);//atlas row index
					var atlasCInd=Math.floor(Math.random()*atlasRC_cnt);
					sprBox.mrk=atlasRInd*atlasRC_cnt+atlasCInd;
					
					sprBox.xClpCur=atlasRInd*(atlas_wPerImg+atlas_span);
					sprBox.yClpCur=atlasCInd*(atlas_wPerImg+atlas_span-5);
				}
			}
		};

		var setMrk4Spr=function(atlasMrk, rInd, cInd,atlasRInd,atlasCInd){
			var spr=_this.sprBoxM[rInd][cInd];
			spr.mrk=atlasMrk;
			spr.xClpCur=atlasRInd*(atlas_wPerImg+atlas_span);
			spr.yClpCur=atlasCInd*(atlas_wPerImg+atlas_span-5);
		};

		var fndNbor=function(rInd1, cInd1){
			var rInd2=rInd1;
			var cInd2=cInd1;
			var fromMrk=Math.floor(Math.random()*2);
			if(fromMrk==0){
				//from row
				cInd2=cInd1+1;
				if(cInd1==_this.colCnt-1){
					cInd2=cInd1-1;
				}
			}else{
				rInd2=rInd1+1;
				if(rInd1==_this.rowCnt-1){
					rInd2=rInd1-1;
				}
			}
			return [rInd2,cInd2];
		};

		var selTwoGrd=function(spr1Ind,edgeGrdLst,edgeGrdIndLst){
			var spr2IndInd=Math.floor(Math.random()*edgeGrdIndLst.length);
			var spr2Ind=edgeGrdIndLst[spr2IndInd];
			var spr1=edgeGrdLst[spr1Ind];
			var spr2=edgeGrdLst[spr2Ind];
			var route=[];
			var vstRecur=[spr1, spr2];
			var isOK=judgeRoute(spr1,spr2,[2,2],vstRecur,route);
			var ret=[spr1,spr2];
			if(isOK[0]< 0){
				ret=undefined;
			}
			return ret;
		};

		//based on two grd, update edgeGrdLst
		var updEdgeGrdLst=function(rcIndLst,edgeGrdLst){
			var spr1=_this.sprBoxM[rcIndLst[0][0]][rcIndLst[0][1]];
			var spr2=_this.sprBoxM[rcIndLst[1][0]][rcIndLst[1][1]];
			edgeGrdLst.splice(edgeGrdLst.indexOf(spr1),1);
			edgeGrdLst.splice(edgeGrdLst.indexOf(spr2),1);
			spr1.shown=false;
			spr2.shown=false;
			var offsets=[[0,-1],[0,1],[-1,0],[1,0]];//four grid around
			for(let i=0;i<offsets.length;i++){
				var offset=offsets[i];
				for(let j=0;j<rcIndLst.length;j++){
					var rcInd=rcIndLst[j];
					var rTmp=rcInd[0]+offset[0];
					var cTmp=rcInd[1]+offset[1];
					if(rTmp<0 || rTmp>=_this.rowCnt||cTmp<0 || cTmp>=_this.colCnt){
						continue;
					}
					var spr=_this.sprBoxM[rTmp][cTmp];
					if(edgeGrdLst.indexOf(spr)>=0 || spr.shown==false){
						continue;
					}
					edgeGrdLst.push(spr);
				}
			}
		};

		var putClp=function(rcIndLst){
			var atlasRInd=Math.floor(Math.random()*_this.atlasRC_cnt);//atlas row index
			var atlasCInd=Math.floor(Math.random()*_this.atlasRC_cnt);
			var atlasMrk=atlasRInd*_this.atlasRC_cnt+atlasCInd;
			setMrk4Spr(atlasMrk, rcIndLst[0][0], rcIndLst[0][1],atlasRInd,atlasCInd);
			setMrk4Spr(atlasMrk, rcIndLst[1][0], rcIndLst[1][1],atlasRInd,atlasCInd);
		};

		var genPattern=function(){
			var edgeGrdLst=[];
			
			//init select two neighbor grids
			var rInd1=Math.floor(Math.random()*_this.rowCnt);
			var cInd1=Math.floor(Math.random()*_this.colCnt);
			var rcInd2=fndNbor(rInd1,cInd1);
			var rInd2=rcInd2[0];
			var cInd2=rcInd2[1];
			
			var rcIndLst=[[rInd1,cInd1],[rInd2,cInd2]];
			putClp(rcIndLst);
			updEdgeGrdLst(rcIndLst,edgeGrdLst);
			console.log([rInd1,cInd1,rInd2,cInd2].join(","));
			while(edgeGrdLst.length>0){
				var edgeGrdIndLst=[];
				for(let i=0;i<edgeGrdLst.length;i++){
					edgeGrdIndLst.push(i);
				}
				var ret=undefined;
				var spr1IndInd=Math.floor(Math.random()*edgeGrdIndLst.length);
				var spr1Ind=edgeGrdIndLst[spr1IndInd];
				edgeGrdIndLst.splice(spr1IndInd,1);
				while(ret==undefined){
					ret=selTwoGrd(spr1Ind,edgeGrdLst, edgeGrdIndLst);
				}
				var spr1=ret[0];
				var spr2=ret[1];
				rcIndLst=[[spr1.rInd,spr1.cInd],[spr2.rInd,spr2.cInd]];
				putClp(rcIndLst);
				updEdgeGrdLst(rcIndLst,edgeGrdLst);
			    //sleep(1000);
				/*
				var tmp=[spr1.rInd,spr1.cInd,spr2.rInd,spr2.cInd];
				for(let j=0;j<edgeGrdLst.length;j++){
					tmp.push(edgeGrdLst[j].rInd);
					tmp.push(edgeGrdLst[j].cInd);
					tmp.push("_");
				}
				console.log("find two "+tmp.join(","));
				*/
			}
			for(let i=0;i<_this.rowCnt;i++){
				for(let j=0;j<_this.colCnt;j++){
					var spr=_this.sprBoxM[i][j];
					spr.shown=true;
				}
			}

		};

		_this.init=function(){
			var scene1=Scene.createNew();
			_this.pushScene(scene1);
			
			//var sprBck=SprBck.createNew(game.getImg("other"));
			var sprBck=SprBck.createNew(_this, "other");
			scene1.pushSprite(sprBck);

			_this.sprPthLne=SprPthLne.createNew(_this, "other");
			scene1.pushSprite(_this.sprPthLne);

			var boxW=_this.ctx.canvas.width/_this.colCnt;
			var boxH=_this.ctx.canvas.height/_this.rowCnt;
			
			for(let i=0;i<_this.rowCnt;i++){
				var sprBoxRowLst=[];
				for(let j=0;j<_this.colCnt;j++){
					var sprBox=SprBox.createNew(_this, "animals");
					sprBox.wClpCur=atlas_wPerImg;
					sprBox.hClpCur=atlas_wPerImg;
					var x=boxW*j;
					var y=boxH*i;
					sprBox.setBaseSize(x, y, boxW, boxH);
					sprBox.shown=true;
					sprBox.rInd=i;
					sprBox.cInd=j;
					scene1.pushSprite(sprBox);
					sprBoxRowLst.push(sprBox);
				}
				_this.sprBoxM.push(sprBoxRowLst);
			}
			genPattern();
			
			// 设置键盘事件处理
			_this.onKeyDown=function(e){
				// Ctrl+Z 撤销操作
				if(e.ctrlKey && e.key==='z'){
					e.preventDefault();
					_this.undo();
				}
			};

		};
		return _this;
	}
}
