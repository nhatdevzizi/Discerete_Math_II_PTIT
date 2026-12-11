const endpoint = 'https://wandbox.org/api';
let compiler;

async function request(path, options) {
  const response = await fetch(endpoint + path, { ...options, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Dịch vụ chấm đang bận. Hãy thử lại.');
  return response.json();
}

export async function run(code, stdin) {
  compiler ??= request('/list.json').then(list => {
    const gcc = list.find(item => /^gcc-\d/.test(item.name)
      && item.switches?.some(group => group.options?.some(option => option.name === 'c++17')));
    if (!gcc) throw new Error('Không tìm thấy GCC cấu hình C++17.');
    return gcc.name;
  }).catch(error => { compiler = undefined; throw error; });

  const config = { compiler: await compiler, code, stdin, options: 'c++17', save: false };
  return request('/compile.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
}

export const normalize = output => output.trim().split(/\s+/).join(' ');

export async function grade(code, cases) {
  let passed = 0;
  for (const test of cases) {
    const result = await run(code, test.input);
    if (result.status !== '0' || result.signal) {
      return { passed, total: cases.length, detail: result.compiler_error || result.program_error || result.signal || 'Chương trình kết thúc với lỗi.' };
    }
    if (normalize(result.program_output ?? '') === normalize(test.output)) passed++;
  }
  return { passed, total: cases.length };
}
