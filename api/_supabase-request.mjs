export async function requestSupabase(path, { method = 'GET', body, headers = {} } = {}) {
    const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) throw new Error('Supabase environment variables are missing');

    const response = await fetch(`${SUPABASE_URL}${path}`, {
        method,
        headers: {
            apikey: SUPABASE_SERVICE_KEY,
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
            'Content-Type': 'application/json',
            ...headers
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`Supabase ${method} ${path} failed: ${response.status} ${await response.text()}`);
    return response.json();
}
