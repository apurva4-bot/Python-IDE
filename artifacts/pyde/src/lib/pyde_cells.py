def _pyde_run(cells):
    """Run the last cell. The ones above it run first with their output hidden, so its variables exist."""
    import ast, contextlib, io, linecache, os, sys, traceback
    scope = sys.modules["__main__"].__dict__
    folder = os.environ.get("PYDE_PLOT_DIR")

    def run(name, code, show):
        linecache.cache[name] = (len(code), None, code.splitlines(True), name)
        tree = ast.parse(code, name)
        last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, name, "exec"), scope)
        if last:
            value = eval(compile(ast.Expression(last.value), name, "eval"), scope)
            if show and value is not None and not code.rstrip().endswith(";"):
                print(repr(value))

    name = ""
    try:
        for name, code in cells[:-1]:
            if folder:
                os.environ["PYDE_PLOT_DIR"] = os.path.join(folder, "before")
                os.makedirs(os.environ["PYDE_PLOT_DIR"], exist_ok=True)
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                run(name, code, False)
                if "matplotlib.pyplot" in sys.modules:
                    sys.modules["matplotlib.pyplot"].close("all")
        if folder:
            os.environ["PYDE_PLOT_DIR"] = folder
        if "pyde_backend" in sys.modules:
            sys.modules["pyde_backend"]._count = 0
        name, code = cells[-1]
        run(name, code, True)
    except Exception as error:
        trace = error.__traceback__
        while trace and trace.tb_frame.f_code.co_filename != name:
            trace = trace.tb_next
        if name != cells[-1][0]:
            print(f"{name} has to run before this one, and it failed:\n", file=sys.stderr)
        traceback.print_exception(type(error), error, trace)
        sys.exit(1)
