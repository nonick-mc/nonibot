import { createContext, useContext } from 'react';
import type { MessageResources } from '../resources';

type ComponentEditorContextValue = {
  basePath: string;
  onRemove: () => void;
};

export const ComponentEditorContext = createContext<ComponentEditorContextValue | null>(null);

export function useComponentEditorContext() {
  const ctx = useContext(ComponentEditorContext);
  if (!ctx)
    throw new Error(
      'useComponentEditorContext must be used within ComponentEditorContext.Provider',
    );
  return ctx;
}

/** EditorCard のネストの深さ(最上位が 0)。背景色の濃さに使う */
export const EditorCardDepthContext = createContext(0);

export const EditorResourcesContext = createContext<MessageResources>({});

export function useEditorResources() {
  return useContext(EditorResourcesContext);
}
