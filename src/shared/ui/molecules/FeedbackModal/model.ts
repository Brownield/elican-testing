import {createQuery} from "@farfetched/core";
import {query} from "@/shared/libs/query.ts";

export const sendFeedbackModalQuery = createQuery({
    name: "sendFeedbackModalQuery",
    handler: async ({smile, details, mod_pack_name, particular}) =>
        await query("client.feedback", "post", {
            smile: smile,
            details: details,
            mod_pack_name: mod_pack_name,
            particular: particular,
        }),
});
