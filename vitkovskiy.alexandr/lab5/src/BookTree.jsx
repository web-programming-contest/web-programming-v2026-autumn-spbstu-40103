import * as React from 'react';

function TreeNode({node, level, initiallyOpen}) {
  const [open, setOpen] = React.useState(initiallyOpen);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <li
      className={hasChildren ? 'tree-node' : 'book'}
      data-testid="tree-level"
      data-level={level}
    >
      {hasChildren ? (
        <details
          data-testid="tree-branch"
          open={open}
          onToggle={(event) => setOpen(event.currentTarget.open)}
        >
          <summary data-testid="tree-toggle">{node.name}</summary>
          <ul>
            {node.children.map((child, index) => (
              <TreeNode
                key={child.name}
                node={child}
                level={level + 1}
                initiallyOpen={initiallyOpen && index === 0}
              />
            ))}
          </ul>
        </details>
      ) : (
        node.name
      )}
    </li>
  );
}

export function BookTree({books}) {
  return (
    <nav className="book-tree" data-testid="tree" aria-label="Каталог книг">
      <ul>
        {books.map((author, index) => (
          <TreeNode
            key={author.name}
            node={author}
            level={1}
            initiallyOpen={index === 0}
          />
        ))}
      </ul>
    </nav>
  );
}
