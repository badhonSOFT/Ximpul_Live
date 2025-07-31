// Replace all instances of color dots with better badges
const colorReplacements = [
  {
    old: `<div className={\\`w-3 h-3 rounded-full \\${\n                                order.selected_color === 'obsidian' ? 'bg-gray-900' : 'bg-gray-500'\n                              }\\`}></div>\n                              <span className="text-gray-900">{order.selected_color}</span>`,
    new: `{order.selected_color === 'obsidian' ? (\n                                <div className="flex items-center gap-1 px-2 py-1 bg-gray-900 rounded-full">\n                                  <div className="w-2 h-2 rounded-full bg-white"></div>\n                                  <span className="text-white text-xs font-semibold">OBSIDIAN</span>\n                                </div>\n                              ) : (\n                                <div className="flex items-center gap-1 px-2 py-1 bg-gray-400 rounded-full">\n                                  <div className="w-2 h-2 rounded-full bg-white"></div>\n                                  <span className="text-white text-xs font-semibold">GRAPHITE</span>\n                                </div>\n                              )}`
  }
];

console.log('Color replacement patterns ready');