import {createQuery} from "@farfetched/core";
import {query} from "@/shared/libs/query.ts";

export const getModpackSingleQuery = createQuery({
    name: "getModpackSingleQuery",
    handler: async (payload) => await query("modpacks.single", "post", payload),
});
