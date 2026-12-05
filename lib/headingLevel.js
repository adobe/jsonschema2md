/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

/**
 * @typedef {import("../types/api.js").MarkdownAst} MarkdownAst
 */

/**
 * Creates a function that moves the headings of a Markdown AST down so that
 * a level 1 heading ends up at the given level. All other headings are moved
 * by the same number of levels, but not below level 6.
 * @param {number} [level=1] - Level of the top heading, an integer from 1 to 6;
 * `undefined` or `null` mean 1
 * @returns {(tree: MarkdownAst) => MarkdownAst} returns the tree with its headings moved,
 * as a copy unless the level is 1
 * @throws {Error} if level is not an integer from 1 to 6
 */
export default function shiftheadings(level) {
  const top = level ?? 1;
  if (!Number.isInteger(top) || top < 1 || top > 6) {
    throw new Error(`Invalid heading level "${level}": must be an integer from 1 to 6.`);
  }
  const offset = top - 1;
  if (offset === 0) {
    return (tree) => tree;
  }
  const shift = (node) => ({
    ...node,
    ...(node.type === 'heading' ? { depth: Math.min(6, node.depth + offset) } : {}),
    ...(node.children ? { children: node.children.map(shift) } : {}),
  });
  return shift;
}
