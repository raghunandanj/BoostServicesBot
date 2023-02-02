import cbquery from "./cbQuery.ts";
import start from "./start.ts";
import menuButtons from "./menuButtons.ts";
import { Composer } from "grammy/mod.ts";
import { MyContext } from "../bot.ts";

const composer = new Composer<MyContext>();

composer.use(cbquery);
composer.use(start);
composer.use(menuButtons);


export default composer;
