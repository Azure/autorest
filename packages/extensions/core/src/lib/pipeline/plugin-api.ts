/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { PathPosition } from "@azure-tools/datastore";
import { Mapping, RawSourceMap } from "source-map";
import { RequestType0, RequestType2, NotificationType2, NotificationType4 } from "vscode-jsonrpc";

import { Message } from "../message";

export namespace IAutoRestPluginTargetTypes {
  export const GetPluginNames = new RequestType0<Array<string>, Error>("GetPluginNames");
  export const Process = new RequestType2<string, string, boolean, Error>("Process");
}
export interface IAutoRestPluginTarget {
  GetPluginNames(): Promise<Array<string>>;
  Process(pluginName: string, sessionId: string): Promise<boolean>;
}

export namespace IAutoRestPluginInitiatorTypes {
  export const ReadFile = new RequestType2<string, string, string, Error>("ReadFile");
  export const GetValue = new RequestType2<string, string, any, Error>("GetValue");
  export const ListInputs = new RequestType2<string, string | undefined, Array<string>, Error>("ListInputs");
  export const ProtectFiles = new NotificationType2<string, string>("ProtectFiles");
  export const WriteFile = new NotificationType4<string, string, string, Array<Mapping> | RawSourceMap | undefined>(
    "WriteFile",
  );
  // Extensions send either two or four positional arguments for this notification.
  /* @internal */ export const Message = "Message";
}
export interface IAutoRestPluginInitiator {
  ReadFile(sessionId: string, filename: string): Promise<string>;
  GetValue(sessionId: string, key: string): Promise<any>;
  ProtectFiles(sessionId: string, fileOrFolder: string): Promise<void>;
  ListInputs(sessionId: string, artifactType?: string): Promise<Array<string>>;

  WriteFile(sessionId: string, filename: string, content: string, sourceMap?: Array<Mapping> | RawSourceMap): void;
  Message(sessionId: string, message: Message, path?: PathPosition, sourceFile?: string): void;
}
