import cbquery from "./cbQuery.ts";
import start from "./start.ts";
import menuButtons from "./menuButtons.ts";
import channelPosts from "./channelPost.ts";
import { Composer } from "grammy/mod.ts";

const composer = new Composer();

composer.use(channelPosts)
composer.use(cbquery);
composer.use(start);
composer.use(menuButtons);


export default composer;
