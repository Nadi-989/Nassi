// يشغّل نموذج الذكاء الاصطناعي داخل المتصفح في خيط منفصل حتى لا تتجمد الصفحة.
// Runs the in-browser AI model in a separate thread so the page stays responsive.
import { WebWorkerMLCEngineHandler } from 'https://esm.run/@mlc-ai/web-llm@0.2.89';

const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (msg) => { handler.onmessage(msg); };
