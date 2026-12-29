import { homedir, userInfo } from "os";
import { join } from "path";
import { parseArgs } from "./parse-args";

const cwd = process.cwd();

describe("ParseArgs", () => {
  it("defaults to undefined", () => {
    expect(parseArgs([""]).options.debug).toBe(undefined);
  });

  it("parse flags", () => {
    expect(parseArgs(["--debug"]).options.debug).toBe(true);
  });

  it("parse flags with explicity value=true", () => {
    expect(parseArgs(["--debug=true"]).options.debug).toBe(true);
  });

  it("parse flags with explicity value:true", () => {
    expect(parseArgs(["--debug:true"]).options.debug).toBe(true);
  });

  it("parse flags with explicity value=false", () => {
    expect(parseArgs(["--debug=false"]).options.debug).toBe(false);
  });

  it("parse flags with explicity value:false", () => {
    expect(parseArgs(["--debug:false"]).options.debug).toBe(false);
  });

  it("parse args with absolute path using : seperator", () => {
    expect(parseArgs(["--input-file:/path/to/folder"]).options["input-file"]).toEqual("/path/to/folder");
  });

  it("parse args with absolute path using = seperator", () => {
    expect(parseArgs(["--input-file=/path/to/folder"]).options["input-file"]).toEqual("/path/to/folder");
  });

  it("parse args with relative path", () => {
    expect(parseArgs(["--input-file:./path/to/folder"]).options["input-file"]).toEqual(join(cwd, "path/to/folder"));
  });

  it.each(["~/path/to/folder", "~\\path\\to\\folder"])("expands the home directory in %s", (path) => {
    expect(parseArgs([`--input-file:${path}`]).options["input-file"]).toBe(homedir() + path.slice(1));
  });

  it("leaves named-user paths unchanged", () => {
    const path = `~${userInfo().username}/path/to/folder`;
    expect(parseArgs([`--input-file:${path}`]).options["input-file"]).toBe(path);
  });

  it("parse args with quotes", () => {
    expect(parseArgs([`--input-file:"/path/to/folder"`]).options["input-file"]).toEqual("/path/to/folder");
  });

  it("parse multipe args", () => {
    expect(parseArgs(["--debug", "--input-file=/path/to/folder", "--preview:false"]).options).toEqual({
      debug: true,
      "input-file": "/path/to/folder",
      preview: false,
    });
  });
});
