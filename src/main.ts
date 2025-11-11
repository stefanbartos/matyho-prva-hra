import './style.css';
import type { IComponent, IPlayerComponent, IRectComponent, ITextComponent } from './types';

const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const context = canvas?.getContext('2d', { alpha: true })!;

function resizeCanvas() {
	const container = canvas.parentElement;
	if (!container) return;
	const rect = container.getBoundingClientRect();
	const dpr = window.devicePixelRatio || 1;

	canvas.width = rect.width;
	canvas.height = rect.height;

	// context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Resize once on load and on window resize
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

console.log(canvas.width, canvas.height);
/* ----------------------------- GAME ---------------------------------- */

let myObstacles: IRectComponent[] = [];
let myScore: ITextComponent;

const myGameArea = {
	canvas: canvas,
	context: context,
	keys: {} as Record<string, boolean>,
	frameNo: 0,
	interval: 0,
	restart: function () {
		this.clear();
		this.frameNo = 0;
		clearInterval(this.interval);
		this.interval = setInterval(updateGameArea, 20);
	},
	start: function () {
		// this.canvas.width = 480;
		// this.canvas.height = 270;
		console.log(this.canvas.width);
		// this.context = this.canvas.getContext('2d');
		this.frameNo = 0;
		myObstacles = [];

		clearInterval(this.interval);
		this.interval = setInterval(updateGameArea, 20);
		window.addEventListener('keydown', function (e) {
			// myGameArea.keys = (myGameArea.keys || []);
			myGameArea.keys[e.key] = true;
		});
		window.addEventListener('keyup', function (e) {
			myGameArea.keys[e.key] = false;
		});
	},
	clear: function () {
		this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
	},
	stop: function () {
		clearInterval(this.interval);
	},
};
function everyinterval(n) {
	if ((myGameArea.frameNo / n) % 1 == 0) {
		return true;
	}
	return false;
}

class Component implements IComponent {
	x;
	y;
	color;

	constructor(color: string, x: number, y: number) {
		this.x = x;
		this.y = y;
		this.color = color;
	}
}

class RectComponent extends Component implements IRectComponent {
	width;
	height;

	constructor(width: number, height: number, color: string, x: number, y: number) {
		super(color, x, y);
		this.width = width;
		this.height = height;
	}

	update() {
		const ctx = myGameArea.context;
		ctx.fillStyle = this.color;
		ctx.fillRect(this.x, this.y, this.width, this.height);
	}
}

class PlayerComponent extends RectComponent implements IPlayerComponent {
	speedX;
	speedY;
	gravity;
	gravitySpeed;

	constructor(width: number, height: number, color: string, x: number, y: number) {
		super(width, height, color, x, y);

		this.speedX = 0;
		this.speedY = 0;
		this.gravity = 0.05;
		this.gravitySpeed = 0;
	}

	crashWith(otherObj: IRectComponent) {
		const myleft = this.x;
		const myright = this.x + this.width;
		const mytop = this.y;
		const mybottom = this.y + this.height;
		const otherleft = otherObj.x;
		const otherright = otherObj.x + otherObj.width;
		const othertop = otherObj.y;
		const otherbottom = otherObj.y + otherObj.height;
		if (mybottom < othertop || mytop > otherbottom || myright < otherleft || myleft > otherright) {
			return false;
		}
		return true;
	}

	newPos() {
		this.gravitySpeed += this.gravity;
		this.x += this.speedX;
		this.y += this.speedY + this.gravitySpeed;
	}
}

class TextComponent extends Component implements ITextComponent {
	text = '';
	font;
	fontSize;

	constructor(fontSize: string, font: string, color: string, x: number, y: number) {
		super(color, x, y);

		this.font = font;
		this.fontSize = fontSize;
	}

	update = () => {
		const context = myGameArea.context;
		context.font = this.fontSize + ' ' + this.font;
		context.fillStyle = this.color;
		context.fillText(this.text, this.x, this.y);
	};
}

let player: IPlayerComponent;

function startGame() {
	myGameArea.start();
	const size = myGameArea.canvas.width / 16;
	player = new PlayerComponent(size, size, 'red', 10, 10);
	myScore = new TextComponent(
		'30px',
		'Consolas',
		'white',
		myGameArea.canvas.width * 0.8,
		myGameArea.canvas.height * 0.08
	);
}

function updateGameArea() {
	if (myGameArea.keys && myGameArea.keys['ArrowLeft']) {
		player.speedX = -1;
	}
	if (myGameArea.keys && myGameArea.keys['ArrowRight']) {
		player.speedX = 1;
	}
	if (myGameArea.keys && myGameArea.keys['ArrowUp']) {
		player.speedY = -1;
		player.gravitySpeed = 0;
	}
	if (myGameArea.keys && myGameArea.keys['ArrowDown']) {
		player.speedY = 1;
	}

	var x, y;
	for (let i = 0; i < myObstacles.length; i += 1) {
		if (
			player.crashWith(myObstacles[i]) ||
			player.y + player.height >= myGameArea.canvas.height ||
			player.y <= 0 ||
			player.x <= 0
		) {
			myGameArea.stop();
			return;
		}
	}
	myGameArea.clear();
	myGameArea.frameNo += 1;
	const progress = Math.ceil(myGameArea.frameNo / 50);
	const ms = 150 - progress;
	if (myGameArea.frameNo == 1 || everyinterval(150)) {
		x = myGameArea.canvas.width;
		let minHeight = 20;
		let maxHeight = 200;
		let height = Math.floor(Math.random() * (maxHeight - minHeight + 1) + minHeight);
		let minGap = 40;
		let maxGap = 250;
		let gap = Math.floor(Math.random() * (maxGap - minGap + 1) + minGap);
		console.log(height);
		myObstacles.push(new RectComponent(10, height, 'green', x, 0));
		myObstacles.push(new RectComponent(10, x - height - gap, 'green', x, height + gap));
	}
	for (let i = 0; i < myObstacles.length; i += 1) {
		myObstacles[i].x -= 1 + myGameArea.frameNo / 500;
		myObstacles[i].update();
	}
	myScore.text = 'SCORE: ' + myGameArea.frameNo;
	myScore.update();
	player.newPos();
	player.update();
}

startGame();
