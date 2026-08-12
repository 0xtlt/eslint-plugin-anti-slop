export interface TsNode {
	type: string;
	typeAnnotation?: TsNode;
	expression?: TsNode;
	typeName?: {
		type: string;
		name?: string;
	};
}

export interface JsxTextNode {
	type: "JSXText";
	value: string;
}
