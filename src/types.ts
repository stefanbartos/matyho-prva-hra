export interface IComponent {
	x: number;
	y: number;
	color: string;
}

export interface IRectComponent extends IComponent {
	height: number;
	width: number;

	update: () => void;
}

export interface IPlayerComponent extends IRectComponent {
	speedX: number;
	speedY: number;
	gravity: number;
	gravitySpeed: number;

	newPos: () => void;
	crashWith: (otherObj: IRectComponent) => boolean;
}

export interface ITextComponent extends IComponent {
	text: string;
	font: string;
	fontSize: string;

	update: () => void;
}
