/// <reference types="astro/client" />

interface ImportMetaEnv {
	readonly PUBLIC_WHATSAPP_PHONE?: string;
	readonly EXCLUDE_PRODUCTS?: string;
	readonly OUT_OF_STOCK_PRODUCTS?: string;
	readonly ACTIVE_MEDIA_CATEGORY?: string;
	readonly ACTIVE_PRODUCT_FLAVORS?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}

declare module "@fontsource/inter" {
	const content: any;
	export default content;
}

declare module "@fontsource/cinzel" {
	const content: any;
	export default content;
}
